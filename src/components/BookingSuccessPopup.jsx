import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle, Calendar, MapPin, Clock } from 'lucide-react';

const BookingSuccessPopup = ({ appointment, onClose }) => {
  useEffect(() => {
    // Auto close after 5 seconds
    const timer = setTimeout(() => {
      onClose();
    }, 5000);
    return () => clearTimeout(timer);
  }, [onClose]);

  if (!appointment) return null;

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
      <motion.div 
        initial={{ scale: 0.5, opacity: 0, y: 50 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.8, opacity: 0 }}
        transition={{ type: "spring", damping: 15, stiffness: 200 }}
        className="bg-white rounded-3xl p-8 max-w-sm w-full shadow-2xl relative overflow-hidden text-center border-t-8 border-green-500"
      >
        {/* Confetti Background Effect (CSS-based) */}
        <div className="absolute inset-0 pointer-events-none opacity-20 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-green-400 via-transparent to-transparent"></div>

        <motion.div
           initial={{ scale: 0 }}
           animate={{ scale: 1, rotate: 360 }}
           transition={{ delay: 0.2, type: "spring", stiffness: 200, damping: 10 }}
           className="w-24 h-24 mx-auto bg-green-100 text-green-500 rounded-full flex items-center justify-center mb-6 shadow-inner"
        >
          <CheckCircle className="w-12 h-12" />
        </motion.div>

        <motion.h2 
           initial={{ opacity: 0, y: 10 }}
           animate={{ opacity: 1, y: 0 }}
           transition={{ delay: 0.4 }}
           className="text-3xl font-black text-slate-800 tracking-tight"
        >
           Appointment Confirmed!
        </motion.h2>

        <motion.p 
           initial={{ opacity: 0 }}
           animate={{ opacity: 1 }}
           transition={{ delay: 0.5 }}
           className="text-green-600 font-bold mb-6 mt-1"
        >
           Your slot is officially locked in.
        </motion.p>

        <motion.div 
           initial={{ opacity: 0, scale: 0.9 }}
           animate={{ opacity: 1, scale: 1 }}
           transition={{ delay: 0.6 }}
           className="bg-slate-50 border border-slate-100 rounded-2xl p-5 text-left space-y-3 shadow-inner"
        >
           <div className="flex items-start gap-3">
              <div className="bg-white p-2 text-indigo-500 rounded-lg shadow-sm border border-slate-100 flex-shrink-0"><Calendar className="w-5 h-5"/></div>
              <div>
                 <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Doctor</p>
                 <p className="font-bold text-slate-800">{appointment.doctor}</p>
                 <p className="text-sm text-slate-500">{appointment.spec}</p>
              </div>
           </div>
           
           <div className="w-full h-px bg-slate-200 my-2"></div>

           <div className="flex items-start gap-3">
              <div className="bg-white p-2 text-emerald-500 rounded-lg shadow-sm border border-slate-100 flex-shrink-0"><MapPin className="w-5 h-5"/></div>
              <div>
                 <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Location & Time</p>
                 <p className="font-bold text-slate-800 line-clamp-1">{appointment.hospital}</p>
                 <p className="text-sm text-slate-500 flex items-center gap-1 mt-0.5"><Clock className="w-3.5 h-3.5"/> {appointment.time}</p>
              </div>
           </div>
        </motion.div>

        <motion.button 
           initial={{ opacity: 0, y: 10 }}
           animate={{ opacity: 1, y: 0 }}
           transition={{ delay: 0.8 }}
           onClick={onClose}
           className="mt-6 w-full bg-slate-800 hover:bg-slate-900 text-white font-bold py-4 rounded-xl shadow-lg transition-transform active:scale-95"
        >
           Done
        </motion.button>
      </motion.div>
    </div>
  );
};

export default BookingSuccessPopup;
