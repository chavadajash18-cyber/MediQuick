const fs = require('fs');
const path = require('path');
const dir = path.join(process.cwd(), 'src', 'pages', 'profile');
if(!fs.existsSync(dir)) fs.mkdirSync(dir, {recursive: true});

const pages = [
  'Orders', 'HealthTrends', 'MyDevices', 'PrescriptionsList', 
  'SavedForLater', 'NotificationsPage', 'MyConsultations', 'WalletSettings',
  'NeedHelp', 'ManageAddress', 'RefundPreferences', 'LegalPolicy'
];

pages.forEach(p => {
  const title = p.replace(/([A-Z])/g, ' $1').trim();
  const content = `import React from 'react';
import { ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const ${p} = () => {
  const navigate = useNavigate();
  return (
    <div className="max-w-2xl mx-auto animate-fade-in pb-10">
      <div className="flex items-center gap-4 p-4 border-b border-slate-100 bg-white sticky top-0 z-10">
        <button onClick={() => navigate(-1)} className="p-2 hover:bg-slate-100 rounded-full transition cursor-pointer">
          <ArrowLeft className="w-6 h-6 text-slate-700" />
        </button>
        <h2 className="text-xl font-bold text-slate-800">${title === 'Prescriptions List' ? 'Prescriptions' : title === 'Notifications Page' ? 'Notifications' : title}</h2>
      </div>
      <div className="p-6">
        <div className="bg-slate-50 rounded-2xl border border-slate-200 p-8 text-center shadow-inner">
          <h3 className="font-bold text-slate-700 text-lg mb-2">${title} is currently unavailable</h3>
          <p className="text-slate-500 text-sm">We are actively integrating this feature with our backend systems. Please check back later.</p>
        </div>
      </div>
    </div>
  );
};
export default ${p};
`;
  fs.writeFileSync(path.join(dir, p + '.jsx'), content);
});
console.log('Pages created successfully.');
