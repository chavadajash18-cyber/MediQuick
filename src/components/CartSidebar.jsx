import React, { useState } from 'react';
import { X, Trash2, MapPin, Plus, CheckCircle2 } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

const CartSidebar = ({ isOpen, onClose }) => {
  const { cartItems, removeFromCart, clearCart } = useCart();
  const { user } = useAuth();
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
        setStep('cart');
        onClose();
      }, 3000);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm transition-opacity" onClick={onClose} />
      <div className="relative w-full max-w-md bg-white h-full shadow-2xl flex flex-col animate-fade-in">
        <div className="p-6 border-b border-slate-100 flex justify-between items-center">
          <h2 className="text-2xl font-bold text-slate-800">
            {step === 'cart' ? 'Your Cart' : step === 'address' ? 'Select Address' : '✓ Order Placed!'}
          </h2>
          <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-full transition-colors">
            <X className="w-6 h-6 text-slate-500" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {step === 'cart' && (
            <>
              {cartItems.length === 0 ? (
                <div className="text-center mt-20">
                  <div className="w-24 h-24 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Trash2 className="w-10 h-10 text-slate-300" />
                  </div>
                  <h3 className="text-xl font-bold text-slate-700">Your cart is empty</h3>
                  <p className="text-slate-500 mt-2">Add medicines from the store to proceed.</p>
                </div>
              ) : (
                cartItems.map(item => (
                  <div key={item.id} className="flex gap-4 items-center bg-slate-50 p-4 rounded-2xl border border-slate-100 hover:border-primary-200 transition-colors">
                    <div className="w-16 h-16 bg-white rounded-xl overflow-hidden flex-shrink-0 shadow-sm border border-slate-100">
                      <img src={item.image_url || getCategoryImage(item.name)} alt={item.name} className="w-full h-full object-cover" />
                    </div>
                    <div className="flex-1">
                      <h4 className="font-bold text-slate-800 line-clamp-1">{item.name}</h4>
                      <p className="text-sm text-slate-500">Qty: {item.quantity}</p>
                      <p className="font-bold text-primary-600 mt-1">₹{(parseFloat(item.price || 0) * item.quantity).toFixed(2)}</p>
                    </div>
                    <button onClick={() => removeFromCart(item.id)} className="p-2 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer" title="Remove Item">
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                ))
              )}
            </>
          )}

          {step === 'address' && (
             <div className="space-y-6">
               <div className="space-y-3">
                 <h3 className="font-bold text-slate-700 flex items-center gap-2">
                   <MapPin className="w-5 h-5 text-primary-600" /> Saved Addresses
                 </h3>
                 {addresses.length === 0 && <p className="text-sm text-slate-500 p-4 bg-slate-50 rounded-xl">No saved addresses found.</p>}
                 {addresses.map((addr, idx) => (
                   <div key={idx} onClick={() => setSelectedAddress(addr)} className={`p-4 rounded-xl border-2 cursor-pointer transition-all ${selectedAddress === addr ? 'border-primary-600 bg-primary-50 shadow-sm' : 'border-slate-100 hover:border-primary-200 bg-white'}`}>
                     <div className="flex gap-3 items-start">
                       <CheckCircle2 className={`w-5 h-5 mt-0.5 ${selectedAddress === addr ? 'text-primary-600' : 'text-slate-300'}`} />
                       <p className="text-slate-700 text-sm font-medium leading-relaxed">{addr}</p>
                     </div>
                   </div>
                 ))}
               </div>
               
               <div className="pt-6 border-t border-slate-100">
                 <h3 className="font-bold text-slate-700 mb-3">Add New Address</h3>
                 <textarea 
                   value={newAddress} 
                   onChange={(e) => setNewAddress(e.target.value)} 
                   placeholder="e.g. 123 Baker Street, Apt 4B, London" 
                   className="w-full p-4 rounded-xl border border-slate-200 focus:ring-2 focus:ring-primary-500 outline-none resize-none h-28 text-sm bg-slate-50 focus:bg-white transition-colors"
                 />
                 <button onClick={saveAddress} disabled={!newAddress.trim()} className="mt-3 w-full flex items-center justify-center gap-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-3 rounded-xl transition-colors disabled:opacity-50 cursor-pointer">
                   <Plus className="w-4 h-4" /> Save Address
                 </button>
               </div>
             </div>
          )}

          {step === 'success' && (
             <div className="text-center mt-10 space-y-4 animate-fade-in">
               <div className="w-24 h-24 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-6 shadow-sm">
                 <CheckCircle2 className="w-12 h-12" />
               </div>
               <h3 className="text-3xl font-bold text-slate-800">Order Placed!</h3>
               <p className="text-slate-500 px-4">Your medicines are preparing for dispatch and will be delivered shortly to:</p>
               <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 mt-4 mx-4">
                 <p className="font-medium text-slate-700 text-sm">{selectedAddress}</p>
               </div>
             </div>
          )}
        </div>

        {cartItems.length > 0 && step !== 'success' && (
          <div className="p-6 bg-white border-t border-slate-100 shadow-[0_-10px_30px_rgba(0,0,0,0.05)] z-10">
            <div className="flex justify-between items-center mb-4">
              <span className="text-slate-500 font-bold uppercase tracking-wider text-xs">Total Amount</span>
              <span className="text-2xl font-bold text-primary-600">₹{totalAmount.toFixed(2)}</span>
            </div>
            
            {step === 'cart' ? (
              <button 
                onClick={() => setStep('address')}
                className="w-full bg-primary-600 hover:bg-primary-700 text-white font-bold py-4 rounded-xl transition-transform hover:-translate-y-1 shadow-lg shadow-primary-600/30 cursor-pointer"
              >
                Proceed to Checkout
              </button>
            ) : (
              <div className="flex gap-3">
                <button 
                  onClick={() => setStep('cart')}
                  className="w-1/3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-4 rounded-xl transition-colors cursor-pointer"
                >
                  Back
                </button>
                <button 
                  onClick={handleCheckout}
                  disabled={!selectedAddress}
                  className="w-2/3 bg-green-600 hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold py-4 rounded-xl transition-transform hover:-translate-y-1 shadow-lg shadow-green-600/30 cursor-pointer"
                >
                  Confirm & Pay
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
export default CartSidebar;
