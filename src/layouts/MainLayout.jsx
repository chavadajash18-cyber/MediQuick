import { Outlet, Link, useLocation, Navigate } from 'react-router-dom';
import { Home, Stethoscope, Bot, Pill, TestTube2, Map, User, Scan, LogOut, ShoppingCart } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

const MainLayout = () => {
  const location = useLocation();
  const { user, logout } = useAuth();
  const { totalItems } = useCart();

  if (!user) {
    return <Navigate to="/auth" replace />;
  }

  const navItems = [
    { name: 'Dashboard', path: '/', icon: <Home className="w-5 h-5" /> },
    { name: 'Find Doctors', path: '/doctors', icon: <Stethoscope className="w-5 h-5" /> },
    { name: 'AI Assistant', path: '/ai-assistant', icon: <Bot className="w-5 h-5" /> },
    { name: 'Medicines', path: '/medicine', icon: <Pill className="w-5 h-5" /> },
    { name: 'Lab Tests', path: '/lab-tests', icon: <TestTube2 className="w-5 h-5" /> },
    { name: 'Hospitals', path: '/hospitals', icon: <Map className="w-5 h-5" /> },
    { name: 'Scan Rx', path: '/scan-rx', icon: <Scan className="w-5 h-5" /> },
    { name: 'Profile', path: '/profile', icon: <User className="w-5 h-5" /> },
  ];

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-slate-200 hidden md:flex flex-col shadow-sm">
        <div className="p-6">
          <Link to="/" className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary-600 to-secondary-500 flex items-center gap-2">
            <Stethoscope className="text-primary-600 w-8 h-8" />
            MediQuick
          </Link>
        </div>
        <nav className="flex-1 px-4 space-y-2 overflow-y-auto">
          {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
                location.pathname === item.path
                  ? 'bg-primary-50 text-primary-700 font-medium shadow-sm'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-primary-600'
              }`}
            >
              {item.icon}
              {item.name}
            </Link>
          ))}
        </nav>
        <div className="p-4 border-t border-slate-200">
           <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-primary-100 text-primary-600 flex items-center justify-center font-bold shadow-inner">
                 {user.username.charAt(0).toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                 <p className="text-sm font-semibold text-slate-800 truncate">{user.username}</p>
                 <p className="text-xs text-slate-500 truncate">{user.email}</p>
              </div>
              <button onClick={logout} className="text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors p-2" title="Logout">
                 <LogOut className="w-5 h-5" />
              </button>
           </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto w-full relative">
        <header className="md:hidden bg-white border-b border-slate-200 p-4 sticky top-0 z-10 flex items-center justify-between shadow-sm">
           <Link to="/" className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary-600 to-secondary-500">
             MediQuick
           </Link>
           <Link to="/profile" className="p-2 bg-slate-100 rounded-lg text-slate-600">
              <User className="w-5 h-5" />
           </Link>
        </header>

        {/* FLOATING ACTION CART ROUTER LINK */}
        <Link 
           to="/cart"
           className="fixed bottom-24 md:bottom-10 right-6 md:right-10 bg-primary-600 hover:bg-primary-700 text-white p-4 rounded-full shadow-[0_10px_40px_rgba(37,99,235,0.4)] transition-transform hover:scale-105 z-40 focus:outline-none flex items-center justify-center group"
           title="Checkout"
        >
           <ShoppingCart className="w-6 h-6 group-hover:-rotate-12 transition-transform" />
           {totalItems > 0 && (
              <span className="absolute -top-2 -right-2 bg-red-500 text-white text-[10px] font-bold w-6 h-6 rounded-full flex items-center justify-center shadow-md border-2 border-white">
                {totalItems}
              </span>
           )}
        </Link>

        <div className="p-4 md:p-10 max-w-7xl mx-auto pb-28 md:pb-10">
          <Outlet />
        </div>

        {/* Mobile Bottom Nav */}
        <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 px-4 py-3 flex justify-between z-20 shadow-[0_-5px_20px_rgba(0,0,0,0.05)]">
          {navItems.slice(0, 5).map((item) => (
             <Link
               key={item.path}
               to={item.path}
               className={`flex flex-col items-center gap-1 p-2 rounded-lg transition-colors ${
                 location.pathname === item.path ? 'text-primary-600 font-bold bg-primary-50 px-4' : 'text-slate-400 hover:text-slate-600'
               }`}
             >
               {item.icon}
               <span className="text-[10px] truncate max-w-[60px]">{item.name}</span>
             </Link>
          ))}
        </nav>
      </main>
    </div>
  );
};

export default MainLayout;
