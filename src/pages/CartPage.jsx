import React, { useState } from 'react';
import { Trash2, MapPin, Plus, CheckCircle2, ArrowLeft } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const CartPage = () => {
  const { cartItems, removeFromCart, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  
  const [step, setStep] = useState('cart'); // 'cart', 'address', 'success'
  const [addresses, setAddresses] = useState(JSON.parse(localStorage.getItem(`addresses_${user?.id}`) || '[]'));
  const [selectedAddress, setSelectedAddress] = useState(null);
  const [newAddress, setNewAddress] = useState('');

  const totalAmount = cartItems.reduce((acc, item) => acc + (parseFloat(item.price || 0) * item.quantity), 0);

  const saveAddress = () => {
    if (!newAddress.trim()) return;
    const updated = [...addresses, newAddress];
    setAddresses(updated);
    localStorage.setItem(`addresses_${user?.id}`, JSON.stringify(updated));
    setSelectedAddress(newAddress);
    setNewAddress('');
  };

  const getCategoryImage = (name) => {
    const letter = encodeURIComponent((name || 'M').charAt(0).toUpperCase());
    const bgs = ['eff6ff', 'f0fdf4', 'fdf2f8', 'fffbeb', 'f5f3ff', 'f0f9ff'];
    const colors = ['2563eb', '16a34a', 'db2777', 'd97706', '7c3aed', '0284c7'];
    const index = (name || '').length % bgs.length;
    return `https://ui-avatars.com/api/?name=${letter}&background=${bgs[index]}&color=${colors[index]}&size=150&font-size=0.5&bold=true`;
  };

  const handleCheckout = () => {
    if (selectedAddress) {
      setStep('success');
      setTimeout(() => {
        clearCart();
        navigate('/');
      }, 4000);
    }
  };

  return (
    <div className="max-w-4xl mx-auto h-[calc(100vh-8rem)] md:h-[calc(100vh-6rem)] flex flex-col bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden animate-fade-in relative">
      <div className="p-6 md:p-8 border-b border-slate-100 flex items-center justify-between sticky top-0 bg-white z-10">
        <div className="flex items-center gap-4">
           {step === 'cart' ? (
             <button onClick={() => navigate(-1)} className="p-2 hover:bg-slate-100 rounded-full transition-colors">
               <ArrowLeft className="w-6 h-6 text-slate-500" />
             </button>
           ) : (
             <button onClick={() => step === 'success' ? navigate('/') : setStep('cart')} className="p-2 hover:bg-slate-100 rounded-full transition-colors">
               <ArrowLeft className="w-6 h-6 text-slate-500" />
             </button>
           )}
           <h2 className="text-2xl md:text-3xl font-bold text-slate-800">
             {step === 'cart' ? 'Secure Checkout' : step === 'address' ? 'Delivery Details' : '✓ Order Confirmed'}
           </h2>
        </div>
        {step !== 'success' && cartItems.length > 0 && (
           <div className="text-right hidden sm:block">
              <p className="text-sm text-slate-500 font-semibold uppercase tracking-widest">Total</p>
              <p className="text-2xl font-bold text-primary-600">₹{totalAmount.toFixed(2)}</p>
           </div>
        )}
      </div>

      <div className="flex-1 overflow-y-auto p-6 md:p-8 bg-slate-50">
        <div className="max-w-2xl mx-auto">
          {step === 'cart' && (
            <div className="space-y-6">
              {cartItems.length === 0 ? (
                <div className="text-center mt-20 bg-white p-10 rounded-3xl border border-slate-100 shadow-sm">
                  <div className="w-24 h-24 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-6">
                    <Trash2 className="w-10 h-10 text-slate-300" />
                  </div>
                  <h3 className="text-2xl font-bold text-slate-700">Your cart is empty</h3>
                  <p className="text-slate-500 mt-2 mb-8">It looks like clinical AI scanning is just waiting for your prescription!</p>
                  <button onClick={() => navigate('/medicine')} className="bg-primary-600 text-white font-bold py-3 px-8 rounded-xl hover:bg-primary-700 transition shadow-lg">
                     Browse Pharmacy
                  </button>
                </div>
              ) : (
                cartItems.map(item => (
                  <div key={item.id} className="flex gap-4 items-center bg-white p-5 rounded-2xl border border-slate-200 shadow-sm hover:border-primary-300 transition-colors">
                    <div className="w-20 h-20 bg-slate-50 rounded-xl overflow-hidden flex-shrink-0 border border-slate-100 p-1">
                      <img src={item.image_url || getCategoryImage(item.name)} alt={item.name} className="w-full h-full object-contain mix-blend-multiply" />
                    </div>
                    <div className="flex-1">
                      <h4 className="font-bold text-slate-800 text-lg line-clamp-1">{item.name}</h4>
                      <p className="text-sm text-slate-500 mt-1">{item.composition || 'Clinical dosage'}</p>
                      <div className="flex items-center gap-4 mt-2">
                         <span className="font-bold text-primary-600 text-lg">₹{(parseFloat(item.price || 0)).toFixed(2)}</span>
                         <span className="bg-slate-100 text-slate-600 px-3 py-1 rounded-lg text-sm font-semibold">Qty: {item.quantity}</span>
                      </div>
                    </div>
                    <button onClick={() => removeFromCart(item.id)} className="p-3 text-red-500 hover:text-white hover:bg-red-500 rounded-xl transition-colors cursor-pointer" title="Remove Item">
                      <Trash2 className="w-6 h-6" />
                    </button>
                  </div>
                ))
              )}
            </div>
          )}

          {step === 'address' && (
             <div className="bg-white p-6 md:p-8 rounded-3xl border border-slate-200 shadow-sm space-y-8">
               <div className="space-y-4">
                 <h3 className="font-bold text-slate-800 text-xl flex items-center gap-2">
                   <MapPin className="w-6 h-6 text-primary-600" /> Choose Delivery Address
                 </h3>
                 {addresses.length === 0 && <p className="text-sm text-slate-500 p-4 bg-amber-50 rounded-xl border border-amber-100">You don't have any saved addresses. Please add one below to proceed.</p>}
                 
                 <div className="grid gap-4">
                    {addresses.map((addr, idx) => (
                      <div key={idx} onClick={() => setSelectedAddress(addr)} className={`p-5 rounded-2xl border-2 cursor-pointer transition-all ${selectedAddress === addr ? 'border-primary-600 bg-primary-50 shadow-md transform scale-[1.01]' : 'border-slate-200 hover:border-primary-300 bg-white'}`}>
                        <div className="flex gap-4 items-start">
                          <CheckCircle2 className={`w-6 h-6 mt-0.5 shrink-0 ${selectedAddress === addr ? 'text-primary-600' : 'text-slate-300'}`} />
                          <p className="text-slate-700 font-medium leading-relaxed">{addr}</p>
                        </div>
                      </div>
                    ))}
                 </div>
               </div>
               
               <div className="pt-8 border-t border-slate-100">
                 <h3 className="font-bold text-slate-800 text-lg mb-4">Add a New Address</h3>
                 <textarea 
                   value={newAddress} 
                   onChange={(e) => setNewAddress(e.target.value)} 
                   placeholder="e.g. 123 Health Ave, Apt 4B, City" 
                   className="w-full p-5 rounded-2xl border border-slate-200 focus:ring-2 focus:ring-primary-500 outline-none resize-none h-32 text-base bg-slate-50 focus:bg-white transition-colors"
                 />
                 <button onClick={saveAddress} disabled={!newAddress.trim()} className="mt-4 w-full flex items-center justify-center gap-2 bg-slate-800 hover:bg-slate-900 text-white font-bold py-4 rounded-xl transition-colors disabled:opacity-50 cursor-pointer text-lg">
                   <Plus className="w-5 h-5" /> Save Address for Future Delivery
                 </button>
               </div>
             </div>
          )}

          {step === 'success' && (
             <div className="text-center mt-12 space-y-6 bg-white p-10 rounded-3xl shadow-sm border border-slate-100 animate-slide-up">
               <div className="w-32 h-32 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-8 shadow-inner">
                 <CheckCircle2 className="w-16 h-16" />
               </div>
               <h3 className="text-4xl font-bold text-slate-800">Order Placed!</h3>
               <p className="text-slate-500 text-lg px-4 leading-relaxed">Your strictly matched clinical medicines are being packed securely and will be dispatched directly to:</p>
               <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200 mt-6 mx-auto max-w-lg shadow-sm">
                 <p className="font-bold text-slate-700 flex items-center justify-center gap-2">
                    <MapPin className="w-5 h-5 text-primary-600" /> Delivery Location
                 </p>
                 <p className="font-medium text-slate-600 mt-2">{selectedAddress}</p>
               </div>
               <p className="text-sm text-slate-400 mt-8">Redirecting to Dashboard...</p>
             </div>
          )}
        </div>
      </div>

      {cartItems.length > 0 && step !== 'success' && (
        <div className="p-6 md:p-8 bg-white border-t border-slate-200 shadow-[0_-20px_40px_rgba(0,0,0,0.05)] sticky bottom-0 z-20">
          <div className="max-w-2xl mx-auto">
              <div className="flex justify-between items-center mb-6 sm:hidden">
                <span className="text-slate-500 font-bold uppercase tracking-wider text-sm">Total Amount</span>
                <span className="text-3xl font-bold text-primary-600">₹{totalAmount.toFixed(2)}</span>
              </div>
              
              {step === 'cart' ? (
                <button 
                  onClick={() => setStep('address')}
                  className="w-full bg-primary-600 hover:bg-primary-700 text-white font-bold py-5 text-lg rounded-2xl transition-transform hover:-translate-y-1 shadow-xl shadow-primary-600/30 cursor-pointer"
                >
                  Proceed to Secure Checkout
                </button>
              ) : (
                <div className="flex gap-4">
                  <button 
                    onClick={() => setStep('cart')}
                    className="w-1/3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-4 text-lg rounded-2xl transition-colors cursor-pointer"
                  >
                    Back
                  </button>
                  <button 
                    onClick={handleCheckout}
                    disabled={!selectedAddress}
                    className="w-2/3 bg-green-600 hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold py-4 text-lg rounded-2xl transition-transform hover:-translate-y-1 shadow-xl shadow-green-600/30 cursor-pointer flex items-center justify-center gap-2"
                  >
                    <CheckCircle2 className="w-6 h-6 shrink-0" /> Pay ₹{totalAmount.toFixed(2)}
                  </button>
                </div>
              )}
          </div>
        </div>
      )}
    </div>
  );
};
export default CartPage;
