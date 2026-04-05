import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Search, ShoppingCart, Activity, Loader } from 'lucide-react';
import { useCart } from '../context/CartContext';

const MedicineDelivery = () => {
  const [searchParams] = useSearchParams();
  const categories = ['All', 'Fever', 'Pain', 'Cold', 'Acidity', 'Diabetes', 'Cardiac', 'Asthma', 'Migraine', 'Thyroid'];
  const [selectedCat, setSelectedCat] = useState('All');
  
  const [searchQuery, setSearchQuery] = useState(searchParams.get('search') || '');
  const [medicines, setMedicines] = useState([]);
  const [loading, setLoading] = useState(false);
  const { addToCart, totalItems, setIsCartOpen } = useCart();

  // Keep search box synced with URL changes
  useEffect(() => {
    const q = searchParams.get('search');
    if (q) {
      setSearchQuery(q);
      setSelectedCat('All');
    }
  }, [searchParams]);

  useEffect(() => {
    const fetchMeds = async () => {
      setLoading(true);
      try {
        let url = `http://localhost:5000/medicines?_limit=24`;
        if (searchQuery) url += `&q=${searchQuery}`;
        else if (selectedCat !== 'All') url += `&q=${selectedCat}`;
        
        const res = await fetch(url);
        let data = await res.json();
        
        // --- WEB SEARCH FALLBACK LOOPHOLE ---
        if (data.length === 0 && searchQuery) {
            try {
               const fallbackRes = await fetch(`http://localhost:5000/api/fallback-search?q=${searchQuery}`);
               const fallbackData = await fallbackRes.json();
               if (fallbackData && fallbackData.length > 0) {
                   data = fallbackData;
               }
            } catch (e) {
               console.error("Fallback search failed", e);
            }
        }
        
        setMedicines(data);
      } catch(err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    
    // Add simple debounce
    const timer = setTimeout(fetchMeds, 300);
    return () => clearTimeout(timer);
  }, [searchQuery, selectedCat]);

  const getCategoryImage = (name, type) => {
    const letter = encodeURIComponent((name || 'M').charAt(0).toUpperCase());
    const bgs = ['eff6ff', 'f0fdf4', 'fdf2f8', 'fffbeb', 'f5f3ff', 'f0f9ff'];
    const colors = ['2563eb', '16a34a', 'db2777', 'd97706', '7c3aed', '0284c7'];
    const index = (name || '').length % bgs.length;
    return `https://ui-avatars.com/api/?name=${letter}&background=${bgs[index]}&color=${colors[index]}&size=300&font-size=0.5&bold=true`;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <h2 className="text-3xl font-bold text-slate-800">Pharmacy & Store</h2>
        <div className="flex items-center gap-4 w-full md:w-auto">
          <div className="relative flex-1 md:w-80">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
            <input 
              type="text" 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search 250,000+ medicines..." 
              className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-primary-500 shadow-sm"
            />
          </div>
          <button onClick={() => setIsCartOpen(true)} className="bg-primary-50 text-primary-600 p-3 rounded-xl relative hover:bg-primary-100 transition-colors cursor-pointer">
            <ShoppingCart className="w-6 h-6" />
            {totalItems > 0 && <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">{totalItems}</span>}
          </button>
        </div>
      </div>

      <div className="flex gap-3 overflow-x-auto pb-2 -mx-4 px-4 md:mx-0 md:px-0 scrollbar-hide">
        {categories.map((cat, i) => (
          <button 
            key={i} 
            onClick={() => { setSelectedCat(cat); setSearchQuery(''); }}
            className={`whitespace-nowrap px-5 py-2 rounded-full border transition-all cursor-pointer ${selectedCat === cat ? 'bg-primary-600 text-white border-primary-600 shadow-md flex-shrink-0' : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50 flex-shrink-0'}`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="bg-green-50 border border-green-200 rounded-xl p-4 flex gap-4 mt-4 items-center">
         <div className="bg-green-100 text-green-600 p-3 rounded-full hidden sm:block">
            <Activity className="w-6 h-6" />
         </div>
         <div className="flex-1">
            <h3 className="font-bold text-green-800 text-lg">Smart AI Scanner</h3>
            <p className="text-green-700 text-sm">Have a doctor's prescription? Upload a photo and our AI will fetch the exact medicines automatically.</p>
         </div>
         <Link to="/scan-rx" className="bg-green-600 text-white font-bold py-3 px-6 rounded-xl shadow-sm hover:bg-green-700 transition cursor-pointer text-center whitespace-nowrap">
            Scan Rx
         </Link>
      </div>

      {loading ? (
        <div className="flex justify-center items-center py-20">
          <Loader className="w-8 h-8 text-primary-600 animate-spin" />
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6 pt-4">
          {medicines.length > 0 ? medicines.map(prod => (
            <div key={prod.id} className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden hover:-translate-y-1 transition-transform cursor-pointer flex flex-col group relative">
              <div className="h-40 overflow-hidden relative bg-slate-100 flex items-center justify-center z-0">
                 {prod.fromWeb && (
                   <div className="absolute top-3 left-3 bg-blue-600 text-white text-[10px] uppercase tracking-wider font-bold px-2 py-1 rounded shadow-sm z-20 flex items-center gap-1">
                     <Activity className="w-3 h-3" /> Live Web Match
                   </div>
                 )}
                 <img src={prod.image_url || getCategoryImage(prod.name, prod.type)} alt={prod.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
              </div>
              <div className="p-4 flex-1 flex flex-col justify-between z-10 bg-white">
                 <div>
                    <h3 className="font-bold text-slate-800 line-clamp-1 truncate" title={prod.name}>{prod.name}</h3>
                    <p className="text-xs text-slate-500 mt-1 truncate" title={prod.composition}>{prod.composition || prod.manufacturer || prod.type}</p>
                 </div>
                 <div className="flex items-center justify-between mt-4">
                    <span className="font-bold text-lg text-primary-600">₹{parseFloat(prod.price || 0).toFixed(2)}</span>
                    <button onClick={() => addToCart(prod)} className="bg-slate-100 hover:bg-primary-600 hover:text-white text-slate-700 w-8 h-8 rounded-full flex items-center justify-center transition-colors cursor-pointer">
                       +
                    </button>
                 </div>
              </div>
            </div>
          )) : (
            <div className="col-span-full text-center py-10 text-slate-500">
              No medicines found matching "{selectedCat !== 'All' ? selectedCat : searchQuery}".
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default MedicineDelivery;
