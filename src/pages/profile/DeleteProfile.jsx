import React from 'react';
import { ArrowLeft, UserX } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const DeleteProfile = () => {
  const navigate = useNavigate();
  return (
    <div className="max-w-2xl mx-auto animate-fade-in pb-10">
      <div className="flex items-center gap-4 p-4 border-b border-slate-100 bg-white sticky top-0 z-10">
        <button onClick={() => navigate(-1)} className="p-2 hover:bg-slate-100 rounded-full transition cursor-pointer">
          <ArrowLeft className="w-6 h-6 text-slate-700" />
        </button>
        <h2 className="text-xl font-bold text-slate-800">Delete Profile</h2>
      </div>
      <div className="p-6">
        <div className="bg-red-50 rounded-2xl border border-red-200 p-8 text-center shadow-inner">
           <UserX className="w-12 h-12 text-red-500 mx-auto mb-4" />
           <h3 className="font-bold text-red-700 text-lg mb-2">Are you sure you want to delete your profile?</h3>
           <p className="text-red-500 text-sm mb-6">This action is permanent and cannot be undone. All your health records, orders, and wallet balance will be lost.</p>
           <button className="bg-red-600 hover:bg-red-700 text-white font-bold py-3 px-8 rounded-xl transition cursor-pointer">
              Permanently Delete
           </button>
        </div>
      </div>
    </div>
  );
};
export default DeleteProfile;
