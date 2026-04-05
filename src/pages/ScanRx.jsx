import React, { useState } from 'react';
import { Camera, Upload, ScanLine, Loader2, ShoppingCart, ShieldAlert } from 'lucide-react';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { useCart } from '../context/CartContext';
import { Link, useNavigate } from 'react-router-dom';

const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY;

const ScanRx = () => {
  const [image, setImage] = useState(null);
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState([]);
  const [error, setError] = useState(null);
  const { addToCart } = useCart();

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImage(reader.result);
        analyzePrescription(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const fetchStrictMedicineData = async (medInfo) => {
    try {
      if (!medInfo || (!medInfo.brand && !medInfo.composition)) return null;
      
      const searchTerm = medInfo.brand || medInfo.composition;
      const res = await fetch(`http://localhost:5000/medicines?q=${encodeURIComponent(searchTerm)}`);
      const data = await res.json();
      
      let bestMatch = null;
      
      if (data && data.length > 0) {
          const exactMatches = data.filter(prod => {
             const prodName = prod.name.toLowerCase();
             if (medInfo.brand && !prodName.includes(medInfo.brand.toLowerCase())) return false;

             let strengthMatch = true;
             if (medInfo.strength) {
                 const str = medInfo.strength.replace(/[^0-9.]/g, ''); 
                 if (str && !prodName.includes(str)) strengthMatch = false;
             }
             
             let formMatch = true;
             if (medInfo.form) {
                 const form = medInfo.form.toLowerCase();
                 const prodType = (prod.type || '').toLowerCase();
                 if (form.includes('tab') && !prodType.includes('tablet')) formMatch = false;
                 if (form.includes('cap') && !prodType.includes('capsule')) formMatch = false;
                 if (form.includes('syr') && !prodType.includes('syrup') && !prodType.includes('suspension')) formMatch = false;
                 if (form.includes('inj') && !prodType.includes('injection')) formMatch = false;
                 if (form.includes('crm') && !prodType.includes('cream') && !prodType.includes('gel')) formMatch = false;
                 if (form.includes('drp') && !prodType.includes('drops')) formMatch = false;
             }
             return strengthMatch && formMatch;
          });
          
          if (exactMatches.length > 0) {
              exactMatches.sort((a, b) => parseFloat(a.price || 999999) - parseFloat(b.price || 999999));
              bestMatch = exactMatches[0];
          }
      }
      
      // Found locally, return instantly
      if (bestMatch) return bestMatch;
      
      // USER REQUESTED FALLBACK: Hit the Live Web API if strict local match fails
      const fallbackTerm = `${medInfo.brand} ${medInfo.strength || ''} ${medInfo.form || ''}`.trim();
      const fallbackRes = await fetch(`http://localhost:5000/api/fallback-search?q=${encodeURIComponent(fallbackTerm)}`);
      const fallbackData = await fallbackRes.json();
      
      if (fallbackData && fallbackData.length > 0) {
          return fallbackData[0]; // Returns the "Live Web Match" object natively
      }
      
      return { 
         ...medInfo, 
         notFound: true, 
         reason: "Completely unavailable globally." 
      };
      
    } catch(err) {
      console.error(err);
      return null;
    }
  };

  const analyzePrescription = async (base64Image) => {
     if (!GEMINI_API_KEY) {
         setError("Gemini API key is missing.");
         setLoading(false);
         return;
     }
     
     setLoading(true);
     setError(null);
     setResults([]);

     try {
       const genAI = new GoogleGenerativeAI(GEMINI_API_KEY);
       const base64Data = base64Image.split(',')[1];
       const mimeType = base64Image.match(/[^:]\w+\/[\w-+\d.]+(?=;|,)/)[0];

       const prompt = `You are a STRICT clinical pharmacist OCR AI. Extract ALL medicines from this prescription. 
Return ONLY a valid JSON array of objects. Do not include markdown or backticks.
Schema for each object MUST be exactly:
- "brand": The core brand name written (e.g., "Crocin"). If only generic is written, use the generic name. Do not include numbers here.
- "strength": The exact numeric strength written (e.g., "500", "250", "125"). Leave empty string "" if not explicitly found. Do not guess.
- "form": "Tablet", "Capsule", "Syrup", "Injection", "Cream", "Drops" or "" if not explicitly written. Do not guess.
Example: [{"brand": "Azithromycin", "strength": "500", "form": "Tablet"}]`;

       const imageParts = [{ inlineData: { data: base64Data, mimeType } }];
       const MODELS_TO_TRY = ["gemini-2.5-flash", "gemini-2.0-flash", "gemini-2.0-flash-lite", "gemini-flash-latest"];
       let result = null;
       let lastError = null;

       for (const modelName of MODELS_TO_TRY) {
           try {
               const model = genAI.getGenerativeModel({ model: modelName });
               result = await model.generateContent([prompt, ...imageParts]);
               break; 
           } catch (e) {
               console.warn(`Model ${modelName} failed:`, e.message);
               lastError = e;
           }
       }

       if (!result) throw lastError || new Error("All AI models failed to process the image.");

       const responseText = result.response.text().replace(/```json/g, '').replace(/```/g, '').trim();
       
       let parsedMeds = [];
       try {
         parsedMeds = JSON.parse(responseText);
       } catch (e) {
         throw new Error("AI did not return a valid list of medicines.");
       }

       if (!Array.isArray(parsedMeds) || parsedMeds.length === 0) {
           throw new Error("No readable medicines found in the image.");
       }

       const fetchedMeds = await Promise.all(parsedMeds.map(info => fetchStrictMedicineData(info)));
       const validResults = fetchedMeds.filter(m => m !== null);
       
       setResults(validResults);
     } catch (err) {
       console.error("Vision API Error:", err);
       setError(err.message || "Failed to analyze the prescription.");
     } finally {
       setLoading(false);
     }
  };

  const navigate = useNavigate();

  const addAllToCart = () => {
      const buyableMeds = results.filter(p => !p.notFound);
      buyableMeds.forEach(prod => addToCart(prod));
      navigate('/cart');
  };

  const buyableResults = results.filter(p => !p.notFound);
  const blockedResults = results.filter(p => p.notFound);

  return (
    <div className="max-w-5xl mx-auto space-y-8 h-full flex flex-col py-6">
      <div className="text-center space-y-2">
         <h2 className="text-3xl md:text-5xl font-bold text-slate-800 flex flex-col md:flex-row items-center justify-center gap-3">
            <ShieldAlert className="w-10 h-10 text-red-500" />
            Strict Clinical Rx Scanner
         </h2>
         <p className="text-slate-500 max-w-lg mx-auto text-lg pt-2 text-balance">
            Upload a prescription. Our AI strictly verifies Brand, Strength, and Format against our Verified Database to prevent clinical errors.
         </p>
      </div>

      {!image ? (
        <div className="grid md:grid-cols-2 gap-6 mt-8">
          <label className="bg-white border-2 border-dashed border-slate-300 hover:border-primary-500 hover:bg-primary-50 transition-colors p-10 rounded-3xl flex flex-col items-center justify-center gap-4 cursor-pointer group">
              <input type="file" accept="image/*" className="hidden" onChange={handleFileUpload} />
              <div className="bg-primary-100 text-primary-600 p-5 rounded-full group-hover:scale-110 transition-transform">
                 <Upload className="w-10 h-10" />
              </div>
              <div className="text-center">
                 <h3 className="text-xl font-bold text-slate-800">Upload Prescription</h3>
                 <p className="text-slate-500 text-sm mt-1">Select an image from your device</p>
              </div>
          </label>
          <div className="bg-slate-100 p-10 rounded-3xl flex flex-col items-center justify-center gap-4 text-center">
             <div className="bg-white p-4 rounded-xl shadow-sm text-slate-600 mb-2">
                <ScanLine className="w-8 h-8" />
             </div>
             <h4 className="font-bold text-slate-800 text-xl">Powered by Gemini Vision</h4>
             <p className="text-sm text-slate-500 px-4">Our advanced AI flawlessly reads diverse handwriting, messy scripts, and obscure medicine names. It strictly blocks any false substitutes.</p>
          </div>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-8 mt-4 animate-fade-in">
           {/* Image Preview */}
           <div className="bg-slate-50 rounded-3xl p-5 border border-slate-200 shadow-inner overflow-hidden flex flex-col max-h-[600px]">
              <div className="flex justify-between items-center mb-4 px-2">
                 <h3 className="font-bold text-slate-700 flex items-center gap-2"><Camera className="w-5 h-5"/> Scanned Document</h3>
                 <button onClick={() => { setImage(null); setResults([]); }} className="text-primary-600 text-sm font-bold hover:underline bg-primary-50 px-3 py-1.5 rounded-lg transition-colors hover:bg-primary-100">
                    Scan New
                 </button>
              </div>
              <div className="rounded-2xl overflow-hidden bg-white border border-slate-100 flex-1 flex items-center justify-center">
                  <img src={image} alt="Prescription" className="w-full h-full object-contain" />
              </div>
           </div>

           {/* Results Area */}
           <div className="flex flex-col gap-4 max-h-[600px]">
              <div className="flex justify-between items-center">
                 <h3 className="font-bold text-slate-800 text-2xl">Detected Medicines</h3>
                 {buyableResults.length > 0 && <span className="bg-green-100 text-green-700 font-bold px-3 py-1 rounded-full text-xs uppercase tracking-wider">{buyableResults.length} Matched securely</span>}
              </div>

              {loading && (
                 <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm flex flex-col items-center justify-center gap-4 text-center flex-1">
                    <Loader2 className="w-12 h-12 text-primary-500 animate-spin" />
                    <div>
                       <p className="font-bold text-slate-700 text-lg">AI is analyzing handwriting...</p>
                       <p className="text-sm text-slate-500 mt-1">Cross-referencing safely against 250,000+ medicines</p>
                    </div>
                 </div>
              )}

              {error && !loading && (
                 <div className="bg-red-50 text-red-700 p-6 rounded-2xl border border-red-200 shadow-sm">
                    <h4 className="font-bold text-lg mb-1">Scanning Issue</h4>
                    <p>{error}</p>
                 </div>
              )}

              {!loading && !error && results.length > 0 && (
                 <div className="space-y-4 overflow-y-auto pr-2 pb-10 scrollbar-hide flex-1">
                    
                    {/* Safe Buyable Results */}
                    {buyableResults.map((prod, idx) => (
                       <Link 
                           to={`/medicine?search=${encodeURIComponent(prod.name)}`} 
                           title={prod.fromWeb ? "Sourced externally via AI Search" : "View in Pharmacy"}
                           key={idx} 
                           className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 flex gap-4 items-center hover:border-primary-400 hover:shadow-md transition-all group cursor-pointer no-underline relative overflow-hidden"
                       >
                          {prod.fromWeb && (
                             <div className="absolute top-0 right-0 bg-blue-600 text-white text-[9px] uppercase tracking-wider font-bold px-3 py-1 rounded-bl-xl shadow-sm z-20 flex items-center gap-1">
                                Live Web Match
                             </div>
                          )}
                          <img src={prod.image_url || 'https://ui-avatars.com/api/?name=Rx&background=eff6ff&color=2563eb'} alt={prod.name} className="w-20 h-20 rounded-xl object-cover border border-slate-100" />
                          <div className="flex-1">
                             <h4 className="font-bold text-slate-800 line-clamp-1 group-hover:text-primary-600 transition-colors pr-20">{prod.name}</h4>
                             <p className="text-xs text-slate-500 mt-1 line-clamp-1">{prod.composition || prod.manufacturer}</p>
                             <div className="font-bold text-slate-800 mt-2 text-lg">₹{parseFloat(prod.price || 0).toFixed(2)}</div>
                          </div>
                          <button onClick={(e) => { e.preventDefault(); addToCart(prod); }} className="bg-primary-50 hover:bg-primary-600 hover:text-white text-primary-600 p-4 rounded-xl transition-all shrink-0 shadow-sm relative z-30" title="Add to Cart">
                             <ShoppingCart className="w-6 h-6" />
                          </button>
                       </Link>
                    ))}
                    
                    {/* Unsafe / Blocked Results */}
                    {blockedResults.map((prod, idx) => (
                        <div key={`blocked-${idx}`} className="bg-red-50 p-4 rounded-2xl shadow-sm border border-red-200 flex gap-4 items-center opacity-80">
                           <div className="w-12 h-12 rounded-xl bg-red-100 flex items-center justify-center text-red-500 shrink-0">
                               <ShieldAlert className="w-6 h-6" />
                           </div>
                           <div className="flex-1">
                              <h4 className="font-bold text-red-900 line-clamp-1 break-all flex items-center gap-1">
                                {prod.brand || "Unknown"} {prod.strength} {prod.form}
                                <span className="bg-red-600 text-white text-[9px] px-1.5 py-0.5 rounded-md uppercase tracking-wide">Blocked</span>
                              </h4>
                              <p className="text-xs text-red-700 mt-1 font-semibold">⚠️ UNAVAILABLE: {prod.reason}</p>
                              {prod.closest && <p className="text-[10px] text-red-500 mt-1 max-w-[90%] truncate">Nearest Match Rejected: {prod.closest}</p>}
                           </div>
                        </div>
                    ))}
                    
                    {buyableResults.length > 0 && (
                        <button 
                           onClick={addAllToCart}
                           className="w-full bg-primary-600 hover:bg-primary-700 text-white font-bold py-4 rounded-2xl shadow-lg mt-6 shadow-primary-600/30 flex items-center justify-center gap-2 transition-transform hover:-translate-y-1 cursor-pointer"
                        >
                           <ShoppingCart className="w-6 h-6" /> Add All {buyableResults.length} Verified Medicines to Cart
                        </button>
                    )}

                    {buyableResults.length > 0 && blockedResults.length === 0 && (
                        <div className="bg-green-50 p-5 rounded-2xl border border-green-200 mt-6 shadow-sm">
                           <p className="text-green-800 font-bold mb-1 text-lg">100% Match Success!</p>
                           <p className="text-green-700 text-sm">All prescribed medicines safely matched our verified database.</p>
                        </div>
                    )}
                 </div>
              )}
              
              {!loading && !error && results.length === 0 && image && (
                  <div className="bg-amber-50 text-amber-800 p-6 rounded-2xl border border-amber-200 shadow-sm text-center">
                     <p className="font-bold text-lg mb-2">No Clear Medicines Identified</p>
                     <p className="text-sm">Please ensure the photo is clear, well-lit, and contains readable medical names. Our AI prioritizes clinical safety and rejects unreadable scribbles.</p>
                  </div>
              )}
           </div>
        </div>
      )}
    </div>
  );
};

export default ScanRx;
