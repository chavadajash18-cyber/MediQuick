import React from 'react';
import { FileText, TestTube2, CheckCircle2 } from 'lucide-react';

const LabTests = () => {
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-3xl font-bold text-slate-800">Lab Tests at Home</h2>
      </div>

      <div className="grid md:grid-cols-2 gap-8">
         <div className="bg-gradient-to-br from-indigo-500 to-purple-600 rounded-3xl p-8 text-white flex flex-col justify-between items-start gap-6 shadow-lg">
            <div>
               <h3 className="text-2xl font-bold mb-2">Comprehensive Checkup</h3>
               <p className="text-indigo-100 mb-6">Complete blood count, lipid profile, liver function, and 30+ more tests from the comfort of your home.</p>
               <div className="bg-white/20 px-4 py-2 rounded-lg font-bold">
                  $89 | Next available slot: Today, 5PM
               </div>
            </div>
            <button className="bg-white text-purple-600 px-6 py-3 rounded-xl font-bold hover:shadow-lg transition-all">
               Book Now
            </button>
         </div>

         <div className="space-y-4">
            <h3 className="text-xl font-bold text-slate-800 mb-2">How it works</h3>
            <div className="flex items-start gap-4">
               <div className="bg-primary-100 text-primary-600 p-3 rounded-full">
                  1
               </div>
               <div>
                  <h4 className="font-bold text-slate-800">Book Test</h4>
                  <p className="text-slate-500 text-sm">Choose from a variety of tests or upload a prescription.</p>
               </div>
            </div>
            <div className="flex items-start gap-4">
               <div className="bg-primary-100 text-primary-600 p-3 rounded-full">
                  2
               </div>
               <div>
                  <h4 className="font-bold text-slate-800">Home Sample Collection</h4>
                  <p className="text-slate-500 text-sm">Our trained phlebotomist visits at your chosen time slot.</p>
               </div>
            </div>
            <div className="flex items-start gap-4">
               <div className="bg-primary-100 text-primary-600 p-3 rounded-full">
                  3
               </div>
               <div>
                  <h4 className="font-bold text-slate-800">Get Digital Reports</h4>
                  <p className="text-slate-500 text-sm">Receive detailed analytics on your dashboard within 24h.</p>
               </div>
            </div>
         </div>
      </div>
    </div>
  );
};

export default LabTests;
