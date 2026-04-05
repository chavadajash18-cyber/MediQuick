import React, { useState } from 'react';
import { Search, Star, MapPin, Calendar as CalendarIcon, Clock } from 'lucide-react';
import { useBooking } from '../context/BookingContext';
import BookingSuccessPopup from '../components/BookingSuccessPopup';

const DoctorBooking = () => {
  const [successApt, setSuccessApt] = useState(null);
  const { bookAppointment } = useBooking();

  const doctors = [
    { id: 1, name: 'Dr. Sarah Jenkins', spec: 'Cardiologist', rating: 4.8, distance: '1.2 km', nextAvailable: 'Today', fee: 600, hospital: 'City Care Hospital', img: 'https://i.pravatar.cc/150?u=a042581f4e29026024d' },
    { id: 2, name: 'Dr. Mike Ross', spec: 'General Physician', rating: 4.9, distance: '3.5 km', nextAvailable: 'Tomorrow', fee: 400, hospital: 'Wellness Clinic', img: 'https://i.pravatar.cc/150?u=a042581f4e29026704d' },
    { id: 3, name: 'Dr. Anna Lee', spec: 'Dermatologist', rating: 4.7, distance: '2.0 km', nextAvailable: 'Thurs', fee: 800, hospital: 'SkinLife Center', img: 'https://i.pravatar.cc/150?u=a04258a2462d826712d' },
    { id: 4, name: 'Dr. Vikram Patel', spec: 'Orthopedic', rating: 4.6, distance: '4.1 km', nextAvailable: 'Today', fee: 1000, hospital: 'Bone & Joint Clinic', img: 'https://i.pravatar.cc/150?u=a04258a1462d826712d' },
  ];

  const handleBook = (doc) => {
    const date = new Date();
    if(doc.nextAvailable === 'Tomorrow') date.setDate(date.getDate() + 1);
    else if(doc.nextAvailable === 'Thurs') date.setDate(date.getDate() + 3);
    
    const formattedDate = date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
    const formattedTime = '10:30 AM';
    
    const docObj = { name: doc.name, specialty: doc.spec };
    const hospObj = { name: doc.hospital };
    
    const newApt = bookAppointment(docObj, hospObj, formattedDate, formattedTime);
    setSuccessApt(newApt);
  };

  return (
    <>
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <h2 className="text-3xl font-bold text-slate-800">Find a Doctor</h2>
        <div className="relative w-full md:w-96">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
          <input 
            type="text" 
            placeholder="Search doctors, specialties..." 
            className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-primary-500 shadow-sm"
          />
        </div>
      </div>

      <div className="flex gap-3 overflow-x-auto pb-2 -mx-4 px-4 md:mx-0 md:px-0 scrollbar-hide">
        {['All', 'Cardiologist', 'General Physician', 'Dermatologist', 'Orthopedic'].map((spec, i) => (
          <button key={i} className={`whitespace-nowrap px-5 py-2 rounded-full border ${i === 0 ? 'bg-primary-600 text-white border-primary-600 shadow-sm' : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50 cursor-pointer transition-colors'}`}>
            {spec}
          </button>
        ))}
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {doctors.map(doc => (
          <div key={doc.id} className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 hover:shadow-md hover:border-primary-200 transition-all">
            <div className="flex items-start gap-4">
              <img src={doc.img} alt={doc.name} className="w-16 h-16 rounded-2xl object-cover bg-slate-100 shadow-sm" />
              <div>
                <h3 className="font-bold text-lg text-slate-800 leading-tight">{doc.name}</h3>
                <p className="text-primary-600 text-sm font-medium mt-0.5">{doc.spec}</p>
                <div className="flex items-center gap-4 mt-2 text-sm text-slate-500">
                  <span className="flex items-center gap-1 font-bold text-slate-600"><Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" /> {doc.rating}</span>
                  <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" /> {doc.distance}</span>
                </div>
              </div>
            </div>
            
            <p className="text-xs font-semibold text-slate-400 mt-4 uppercase tracking-wider">{doc.hospital}</p>
            
            <div className="mt-2 pt-4 border-t border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm text-slate-600">
                <Clock className="w-4 h-4 text-emerald-500" />
                <span className="font-semibold text-slate-800">{doc.nextAvailable}</span>
              </div>
              <button 
                onClick={() => handleBook(doc)}
                className="bg-primary-600 text-white px-5 py-2.5 rounded-xl font-bold hover:bg-primary-700 transition cursor-pointer shadow-md shadow-primary-500/20 active:scale-95"
              >
                Book ₹{doc.fee}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
    
    {successApt && (
       <BookingSuccessPopup 
          appointment={successApt} 
          onClose={() => setSuccessApt(null)} 
       />
    )}
    </>
  );
};

export default DoctorBooking;
