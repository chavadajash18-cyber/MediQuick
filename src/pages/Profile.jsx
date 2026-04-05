import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { 
  ChevronLeft, Search, ShoppingCart, 
  ShoppingBag, Activity, MonitorSmartphone, 
  FileText, Heart, Bell, UserRound, 
  Wallet, Headset, MapPin, Landmark, 
  ShieldCheck, UserX, ChevronRight, Settings 
} from 'lucide-react';

const Profile = () => {
  const navigate = useNavigate();
  const { totalItems, setIsCartOpen } = useCart();

  const menuItems1 = [
    { icon: ShoppingBag, label: 'Orders', path: '/profile/orders' },
    { icon: Activity, label: 'Health Trends', path: '/profile/health-trends' },
    { icon: MonitorSmartphone, label: 'My Devices', path: '/profile/devices', badge: 'NEW' },
    { icon: FileText, label: 'Prescriptions', path: '/profile/prescriptions' },
    { icon: Heart, label: 'Saved for Later', path: '/profile/saved' },
  ];

  const menuItems2 = [
    { icon: Bell, label: 'Notifications', path: '/profile/notifications' },
    { icon: UserRound, label: 'My Consultations', path: '/profile/consultations' },
    { icon: Wallet, label: 'Wallet', path: '/profile/wallet' },
    { icon: Headset, label: 'Need Help', path: '/profile/help' },
    { icon: MapPin, label: 'Manage Address', path: '/profile/addresses' },
    { icon: Landmark, label: 'Set Refund Preferences', path: '/profile/refunds' },
    { icon: Settings, label: 'Settings', path: '/profile/settings' },
    { icon: ShieldCheck, label: 'Legal', path: '/profile/legal' },
    { icon: UserX, label: 'Delete Profile', path: '/profile/delete', isDelete: true },
  ];

  const MenuItem = ({ item }) => (
    <div 
      onClick={() => navigate(item.path)}
      className="flex items-center justify-between p-4 border-b border-slate-100 bg-white hover:bg-slate-50 transition cursor-pointer"
    >
      <div className="flex items-center gap-4">
        <item.icon className="w-6 h-6 text-emerald-500" />
        <span className="text-slate-700 font-medium text-[15px]">{item.label}</span>
        {item.badge && (
          <span className="bg-teal-700 text-white text-[10px] px-1.5 py-0.5 rounded uppercase tracking-wider font-bold">
            {item.badge}
          </span>
        )}
      </div>
      <ChevronRight className="w-5 h-5 text-emerald-600" />
    </div>
  );

  return (
    <div className="max-w-md mx-auto bg-slate-50 min-h-screen pb-10 shadow-sm overflow-hidden flex flex-col pt-2">
      
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 bg-white sticky top-0 z-10 border-b-4 border-indigo-400 rounded-b-xl shadow-sm">
        <button onClick={() => navigate('/')} className="p-1 cursor-pointer">
          <ChevronLeft className="w-6 h-6 text-slate-700" />
        </button>
        <h2 className="text-lg font-bold text-slate-800">Profile</h2>
        <div className="flex items-center gap-3">
          <button className="p-1 cursor-pointer"><Search className="w-5 h-5 text-slate-700" /></button>
          <button onClick={() => setIsCartOpen(true)} className="p-1 relative cursor-pointer">
            <ShoppingCart className="w-5 h-5 text-slate-700" />
            {totalItems > 0 && <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] font-bold rounded-full w-4 h-4 flex items-center justify-center">{totalItems}</span>}
          </button>
        </div>
      </div>

      <div className="mt-2 bg-white flex flex-col">
        {menuItems1.map((item, idx) => (
          <MenuItem key={idx} item={item} />
        ))}
        
        {/* Banner */}
        <div className="p-4 bg-white border-b border-slate-100">
           <div className="bg-gradient-to-r from-gray-900 via-gray-800 to-gray-600 p-4 rounded-xl flex items-center gap-4 justify-between cursor-pointer hover:shadow-lg transition-shadow border border-gray-700">
              <div className="flex items-center gap-4">
                 <div className="bg-yellow-100/20 p-2 rounded-lg backdrop-blur-sm">
                    <Wallet className="w-8 h-8 text-yellow-500 fill-yellow-500/20" />
                 </div>
                 <div>
                    <h3 className="text-yellow-100 font-semibold text-sm">Introducing Corporate Membership</h3>
                    <p className="text-gray-300 text-xs mt-0.5">Sign up to avail exclusive benefits</p>
                 </div>
              </div>
              <ChevronRight className="w-4 h-4 text-yellow-100 disabled:true" />
           </div>
        </div>

        {menuItems2.map((item, idx) => (
          <MenuItem key={idx} item={item} />
        ))}
      </div>
    </div>
  );
};

export default Profile;
