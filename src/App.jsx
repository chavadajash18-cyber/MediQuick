import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import MainLayout from './layouts/MainLayout';
import Dashboard from './pages/Dashboard';
import DoctorBooking from './pages/DoctorBooking';
import AIHealthAssistant from './pages/AIHealthAssistant';
import MedicineDelivery from './pages/MedicineDelivery';
import LabTests from './pages/LabTests';
import HospitalsMap from './pages/HospitalsMap';
import Profile from './pages/Profile';
import ScanRx from './pages/ScanRx';
import CartPage from './pages/CartPage';
import Auth from './pages/Auth';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { BookingProvider } from './context/BookingContext';

import Orders from './pages/profile/Orders';
import HealthTrends from './pages/profile/HealthTrends';
import MyDevices from './pages/profile/MyDevices';
import PrescriptionsList from './pages/profile/PrescriptionsList';
import SavedForLater from './pages/profile/SavedForLater';
import NotificationsPage from './pages/profile/NotificationsPage';
import MyConsultations from './pages/profile/MyConsultations';
import WalletSettings from './pages/profile/WalletSettings';
import NeedHelp from './pages/profile/NeedHelp';
import ManageAddress from './pages/profile/ManageAddress';
import RefundPreferences from './pages/profile/RefundPreferences';
import LegalPolicy from './pages/profile/LegalPolicy';
import Settings from './pages/profile/Settings';
import DeleteProfile from './pages/profile/DeleteProfile';

function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <BookingProvider>
          <Router>
        <Routes>
          <Route path="/" element={<MainLayout />}>
            <Route index element={<Dashboard />} />
            <Route path="doctors" element={<DoctorBooking />} />
            <Route path="ai-assistant" element={<AIHealthAssistant />} />
            <Route path="medicine" element={<MedicineDelivery />} />
            <Route path="lab-tests" element={<LabTests />} />
            <Route path="hospitals" element={<HospitalsMap />} />
            <Route path="profile" element={<Profile />} />
            <Route path="scan-rx" element={<ScanRx />} />
            <Route path="cart" element={<CartPage />} />
            
            <Route path="profile/orders" element={<Orders />} />
            <Route path="profile/health-trends" element={<HealthTrends />} />
            <Route path="profile/devices" element={<MyDevices />} />
            <Route path="profile/prescriptions" element={<PrescriptionsList />} />
            <Route path="profile/saved" element={<SavedForLater />} />
            <Route path="profile/notifications" element={<NotificationsPage />} />
            <Route path="profile/consultations" element={<MyConsultations />} />
            <Route path="profile/wallet" element={<WalletSettings />} />
            <Route path="profile/help" element={<NeedHelp />} />
            <Route path="profile/addresses" element={<ManageAddress />} />
            <Route path="profile/refunds" element={<RefundPreferences />} />
            <Route path="profile/legal" element={<LegalPolicy />} />
            <Route path="profile/settings" element={<Settings />} />
            <Route path="profile/delete" element={<DeleteProfile />} />
          </Route>
          <Route path="/auth" element={<Auth />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
          </Router>
        </BookingProvider>
      </CartProvider>
    </AuthProvider>
  );
}

export default App;
