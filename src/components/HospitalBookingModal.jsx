import React, { useState, useEffect } from 'react';
import { Loader2, X, Star, Calendar, Clock, Contact, HandCoins } from 'lucide-react';
import { useBooking } from '../context/BookingContext';
import BookingSuccessPopup from './BookingSuccessPopup';

const HospitalBookingModal = ({ hospital, onClose }) => {
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successApt, setSuccessApt] = useState(null);
  const { bookAppointment } = useBooking();

  useEffect(() => {
    if (!hospital) return;
    const fetchDoctors = async () => {
      setLoading(true);
      try {
        const res = await fetch(`http://localhost:5000/api/hospital-doctors?hospital=${encodeURIComponent(hospital.name)}&lat=${hospital.lat}&lng=${hospital.lng}`);
        const data = await res.json();
        if (data.error) throw new Error(data.error);
        setDoctors(data);
      } catch (err) {
        setError('Failed to fetch real-time doctors for this hospital. Please try another.');
      } finally {
        setLoading(false);
      }
    };
    fetchDoctors();
  }, [hospital]);

  const handleBook = (doctor) => {
    // Generate a reasonable future time for MVP effect
    const date = new Date();
    date.setDate(date.getDate() + Math.floor(Math.random() * 3));
    const hours = Math.floor(Math.random() * 8) + 9; // 9am - 5pm
    const mins = Math.random() > 0.5 ? '00' : '30';
    const ampm = hours >= 12 ? 'PM' : 'AM';
    const formattedTime = `${hours > 12 ? hours - 12 : hours}:${mins} ${ampm}`;
    const formattedDate = date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });

    const newApt = bookAppointment(doctor, hospital, formattedDate, formattedTime);
    setSuccessApt(newApt);
  };

  if (!hospital) return null;

  return (
    <>
      <div className="fixed inset-0 z-[5000] flex items-end md:items-center justify-center bg-slate-900/50 backdrop-blur-sm p-0 md:p-4">
        <div className="bg-white rounded-t-3xl md:rounded-3xl w-full max-w-2xl max-h-[90vh] flex flex-col shadow-2xl animate-slide-up md:animate-fade-in overflow-hidden relative">
          
          <button onClick={onClose} className="absolute right-4 top-4 p-2 bg-slate-100 hover:bg-slate-200 rounded-full transition z-10">
            <X className="w-5 h-5 text-slate-700" />
          </button>

          {/* Hospital Header */}
          <div className="p-6 pb-4 border-b border-slate-100 bg-slate-50">
            <h2 className="text-2xl font-black text-slate-800 pr-10 leading-tight">{hospital.name}</h2>
            <p className="text-slate-500 mt-1 line-clamp-1">{hospital.address}</p>
            <div className="flex items-center gap-3 mt-3">
              <span className="flex items-center gap-1 bg-amber-100 text-amber-700 px-2.5 py-1 rounded-lg text-sm font-bold">
                <Star className="w-4 h-4 fill-amber-500" /> {hospital.rating}
              </span>
              <span className="text-slate-500 text-sm font-medium">{hospital.isBoosted ? 'Premium Facility' : 'Verified Center'}</span>
            </div>
          </div>

          {/* Doctors List */}
          <div className="p-6 overflow-y-auto custom-scrollbar flex-1 bg-white">
            <h3 className="font-bold text-slate-800 text-lg mb-4">Available Specialists</h3>
            
            {loading ? (
              <div className="py-12 flex flex-col items-center justify-center text-center">
                <Loader2 className="w-10 h-10 animate-spin text-primary-500 mb-4" />
                <p className="text-slate-600 font-bold">Connecting to hospital database...</p>
                <p className="text-sm text-slate-400">Fetching live doctor schedules and availability</p>
              </div>
            ) : error ? (
              <div className="bg-red-50 text-red-600 p-4 rounded-xl text-center border border-red-100">
                {error}
              </div>
            ) : doctors.length === 0 ? (
              <div className="text-center py-10 text-slate-500">No doctors currently available at this location.</div>
            ) : (
              <div className="space-y-4">
                {doctors.map(doc => (
                  <div key={doc.id} className="border border-slate-100 rounded-2xl p-4 flex flex-col sm:flex-row gap-4 hover:border-primary-200 transition-colors bg-slate-50/50">
                    <img src={doc.avatar} alt={doc.name} className="w-16 h-16 rounded-2xl object-cover bg-white shadow-sm" />
                    <div className="flex-1">
                      <div className="flex justify-between items-start">
                        <div>
                          <h4 className="font-bold text-slate-800 text-lg">{doc.name}</h4>
                          <p className="text-primary-600 font-medium text-sm">{doc.specialty}</p>
                        </div>
                        <div className="flex items-center gap-1 bg-slate-100 px-2 py-0.5 rounded-md text-xs font-bold text-slate-600">
                           <Star className="w-3 h-3 fill-amber-500 text-amber-500"/> {doc.rating}
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-4 mt-3 text-xs text-slate-500 font-medium bg-white py-2 px-3 rounded-xl border border-slate-100">
                        <span className="flex items-center gap-1.5"><Contact className="w-4 h-4 text-slate-400"/> {doc.contact}</span>
                        <span className="w-1 h-1 bg-slate-300 rounded-full"></span>
                        <span className="flex items-center gap-1.5"><HandCoins className="w-4 h-4 text-slate-400"/> Consult Fee: ₹{doc.fee}</span>
                      </div>
                    </div>

                    <div className="flex flex-col justify-end pt-3 sm:pt-0 sm:pl-4 sm:border-l border-slate-100 sm:w-32 shrink-0 gap-2">
                       <button 
                         onClick={() => handleBook(doc)}
                         className="w-full bg-primary-600 hover:bg-primary-700 text-white py-2.5 rounded-xl font-bold shadow-md shadow-primary-500/20 transition-all active:scale-95"
                       >
                         Book ₹{doc.fee}
                       </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {successApt && (
         <BookingSuccessPopup 
            appointment={successApt} 
            onClose={() => {
               setSuccessApt(null);
               onClose(); // close modal as well
            }} 
         />
      )}
    </>
  );
};

export default HospitalBookingModal;
