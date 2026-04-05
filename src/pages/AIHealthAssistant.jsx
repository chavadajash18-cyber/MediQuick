import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, ShieldAlert, Loader2 } from 'lucide-react';
import { Link } from 'react-router-dom';

const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY;

// Try multiple model endpoints in order until one works
const MODELS_TO_TRY = [
  "gemini-2.5-flash",
  "gemini-2.0-flash",
  "gemini-2.0-flash-lite",
  "gemini-flash-latest",
];

const callGeminiAPI = async (userMessage) => {
  const systemPrompt = `You are MediQuick's AI Health Assistant. You have access to Google Search to verify your answers. Use it.

Rules:
- Base your answers on real, verified medical information from Google Search results.
- Keep answers SHORT (max 150 words). A sick person needs their answer in seconds.
- Start with a one-line summary of the likely issue.
- Then give 2-3 bullet points: medicine name + dosage, or a quick home remedy.
- Include accurate, specific information — correct medicine names, correct dosages.
- Use simple everyday language. No medical jargon.
- Do NOT repeat the user's question back.
- Do NOT write long paragraphs or essays.
- Do NOT use markdown formatting for emphasis (no **, no ##, no *).
- ANY specific medicine or pill you recommend MUST be wrapped EXACTLY like this: [MED: MedicineName]. 
- CRITICAL RULE: Put ONLY the commercial brand name inside the brackets! Do NOT include dosages (mg/ml/g), active ingredients, or parentheses inside [MED: ]. Put dosages OUTSIDE.
- CORRECT Example: Take [MED: Dolo] 650mg or [MED: Allegra] 120mg.
- INCORRECT Example: Take [MED: Dolo 650mg] or [MED: Excedrin (Aspirin 50mg)].
- End with: "See a doctor if symptoms persist beyond 2-3 days."
- If it sounds serious, say "Please visit a hospital immediately" at the top.

You are a helpful pharmacist giving quick, accurate, fact-checked advice.`;

  const body = {
    contents: [
      {
        role: "user",
        parts: [{ text: systemPrompt + "\n\nUser question: " + userMessage }]
      }
    ],
    tools: [
      {
        google_search: {}
      }
    ]
  };

  let lastError = null;

  for (const model of MODELS_TO_TRY) {
    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${GEMINI_API_KEY}`;
      
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        console.warn(`Model ${model} failed:`, errData?.error?.message || res.statusText);
        lastError = errData?.error?.message || res.statusText;
        continue; // Try next model
      }

      const data = await res.json();
      const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
      
      if (text) {
        console.log(`Successfully used model: ${model}`);
        return text;
      }
      
      lastError = "No text in response";
    } catch (err) {
      console.warn(`Model ${model} error:`, err.message);
      lastError = err.message;
    }
  }

  throw new Error(lastError || "All models failed.");
};

const AIHealthAssistant = () => {
  const [messages, setMessages] = useState([
    { text: "Hello! I am MediAI, your health assistant. I can help answer medical questions, check symptoms, or suggest remedies. How can I help you today?", isBot: true },
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;
    
    const userMessage = input.trim();
    setMessages(prev => [...prev, { text: userMessage, isBot: false }]);
    setInput('');
    setIsLoading(true);

    try {
      if (GEMINI_API_KEY && GEMINI_API_KEY !== "") {
        const aiResponse = await callGeminiAPI(userMessage);
        setMessages(prev => [...prev, { text: aiResponse, isBot: true }]);
      } else {
        await new Promise(resolve => setTimeout(resolve, 1500));
        setMessages(prev => [...prev, { 
          text: `You asked: "${userMessage}".\n\n(Demo Mode: Add your Gemini API key to the .env file to get real AI responses.)`, 
          isBot: true 
        }]);
      }
    } catch (error) {
      console.error("Gemini API Error:", error);
      setMessages(prev => [...prev, { 
        text: `Sorry, I encountered an error: ${error.message}\n\nPlease check that your API key is valid and that the Gemini API is accessible from your network.`, 
        isBot: true 
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  const renderMessageTexts = (text) => {
    if (!text) return null;
    const parts = text.split(/\[MED:(.*?)\]/g);
    return parts.map((part, index) => {
      if (index % 2 === 1) { // Matched medicine name
        const medName = part.trim();
        return (
          <Link 
            key={index} 
            to={`/medicine?search=${encodeURIComponent(medName)}`} 
            className="inline-flex items-center gap-1 bg-white text-primary-600 font-bold px-3 py-1 rounded-full shadow-sm border border-primary-200 hover:bg-primary-50 hover:-translate-y-0.5 transition-all text-sm mx-1 cursor-pointer no-underline"
          >
            💊 Buy {medName}
          </Link>
        );
      }
      return <span key={index}>{part}</span>;
    });
  };

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)] md:h-[calc(100vh-6rem)]">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-3xl font-bold text-slate-800 flex items-center gap-2">
          <Bot className="w-8 h-8 text-secondary-500" />
          Health Assistant
        </h2>
        {!GEMINI_API_KEY && (
          <span className="text-xs bg-amber-100 text-amber-700 px-3 py-1 rounded-full font-semibold border border-amber-200">
            Running in Demo Mode
          </span>
        )}
      </div>

      <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-4 flex gap-3 text-blue-800 text-sm">
        <ShieldAlert className="w-5 h-5 flex-shrink-0" />
        <p><strong>Disclaimer:</strong> This AI provides informational advice only, not professional medical diagnosis or treatment.</p>
      </div>

      {/* Chat Area */}
      <div className="flex-1 bg-white rounded-3xl shadow-sm border border-slate-100 p-6 overflow-y-auto mb-4 flex flex-col gap-4">
        {messages.map((msg, i) => (
          <div key={i} className={`flex gap-3 max-w-[80%] ${!msg.isBot ? 'self-end flex-row-reverse' : 'self-start'}`}>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${msg.isBot ? 'bg-secondary-100 text-secondary-600' : 'bg-primary-100 text-primary-600'}`}>
              {msg.isBot ? <Bot className="w-5 h-5" /> : <User className="w-5 h-5" />}
            </div>
            <div className={`p-4 rounded-2xl whitespace-pre-wrap leading-relaxed ${msg.isBot ? 'bg-slate-100 text-slate-800 rounded-tl-none' : 'bg-primary-600 text-white rounded-tr-none'}`}>
              {renderMessageTexts(msg.text)}
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex gap-3 max-w-[80%] self-start">
            <div className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 bg-secondary-100 text-secondary-600">
              <Bot className="w-5 h-5" />
            </div>
            <div className="p-4 rounded-2xl bg-slate-100 text-slate-800 rounded-tl-none flex items-center gap-2">
              <Loader2 className="w-4 h-4 animate-spin text-secondary-600" />
              Thinking...
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <form onSubmit={handleSend} className="relative">
        <input 
          type="text" 
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Describe your symptoms or ask a medical question..." 
          className="w-full pl-6 pr-14 py-4 rounded-2xl border border-slate-200 shadow-sm focus:outline-none focus:ring-2 focus:ring-primary-500 text-lg disabled:opacity-50"
          disabled={isLoading}
        />
        <button 
          type="submit" 
          disabled={!input.trim() || isLoading}
          className="absolute right-3 top-1/2 -translate-y-1/2 bg-primary-600 text-white p-2 rounded-xl hover:bg-primary-700 transition-colors disabled:opacity-50 disabled:hover:bg-primary-600"
        >
          {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
        </button>
      </form>
    </div>
  );
};

export default AIHealthAssistant;

