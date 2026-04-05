import React from 'react';
import { Calendar, Pill, Stethoscope, Clock, ChevronRight, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useBooking } from '../context/BookingContext';

const Dashboard = () => {
  const { user } = useAuth();
  const { appointments, cancelAppointment } = useBooking();

  const dummyAppointments = [
    { id: 1, doctor: 'Dr. Sarah Jenkins', spec: 'Cardiologist', time: 'Today, 2:30 PM', status: 'Upcoming', hospital: 'City Care Hospital' },
    { id: 2, doctor: 'Dr. Mike Ross', spec: 'General Physician', time: 'Tomorrow, 10:00 AM', status: 'Upcoming', hospital: 'Wellness Clinic' },
  ];

  const upcomingAppointments = appointments.length > 0 ? appointments : dummyAppointments;

  const handleCancelClick = (id) => {
     if (typeof id === 'string') {
        // Real appointments have string IDs like apt-1712435
        cancelAppointment(id);
     } else {
        alert("This is a dummy appointment and cannot be cancelled.");
     }
  };

  const quickActions = [
    { name: 'Book Doctor', path: '/doctors', icon: <Stethoscope className="w-6 h-6" />, color: 'bg-blue-100 text-blue-600' },
    { name: 'Order Medicine', path: '/medicine', icon: <Pill className="w-6 h-6" />, color: 'bg-green-100 text-green-600' },
    { name: 'Lab Test', path: '/lab-tests', icon: <Clock className="w-6 h-6" />, color: 'bg-purple-100 text-purple-600' },
    { name: 'Scan Rx', path: '/scan-rx', icon: <Calendar className="w-6 h-6" />, color: 'bg-orange-100 text-orange-600' },
  ];

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header Section */}
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-3xl font-bold text-slate-800">Hello, {user?.name || user?.username} 👋</h2>
          <p className="text-slate-500 mt-1">Ready to manage your health today?</p>
        </div>
      </div>

      {/* Quick Actions Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {quickActions.map((action, idx) => (
          <Link 
            key={idx} 
            to={action.path}
            className="glass-card rounded-2xl p-6 flex flex-col items-center justify-center gap-3 hover:-translate-y-1 transition-transform cursor-pointer"
          >
            <div className={`p-4 rounded-full ${action.color}`}>
              {action.icon}
            </div>
            <span className="font-semibold text-slate-700">{action.name}</span>
          </Link>
        ))}
      </div>

      <div className="grid md:grid-cols-2 gap-8">
        {/* Appointments Widget */}
        <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-xl font-bold text-slate-800">Upcoming Appointments</h3>
            <Link to="/profile" className="text-primary-600 text-sm font-medium hover:underline flex items-center">
              View All <ChevronRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="space-y-4">
            {upcomingAppointments.map((apt) => (
              <div key={apt.id} className="flex items-center p-4 bg-slate-50 rounded-2xl border border-slate-100 gap-4 group">
                <div className="bg-primary-100 text-primary-600 p-3 rounded-xl">
                  <Calendar className="w-6 h-6" />
                </div>
                <div className="flex-1">
                  <h4 className="font-bold text-slate-800">{apt.doctor}</h4>
                  <p className="text-sm text-slate-500">{apt.spec}</p>
                  <p className="text-sm text-primary-600 font-medium mt-0.5">{apt.time} • {apt.hospital}</p>
                </div>
                <button 
                  onClick={() => handleCancelClick(apt.id)}
                  className="p-2 md:opacity-0 group-hover:opacity-100 focus:opacity-100 text-slate-400 hover:bg-red-50 hover:text-red-600 rounded-xl transition-all cursor-pointer"
                  title="Cancel Appointment"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* AI Health Summary Widget */}
        <div className="bg-gradient-to-br from-primary-600 to-secondary-600 rounded-3xl p-6 shadow-lg text-white">
          <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
            AI Weekly Summary
          </h3>
          <p className="text-white/90 leading-relaxed mb-6">
            Based on your recent logs, you have been sleeping better. Don't forget to take your Vitamin D today with lunch. Your upcoming physical is in 2 days.
          </p>
          <Link to="/ai-assistant" className="inline-block bg-white text-primary-600 px-6 py-2 rounded-full font-bold hover:bg-slate-100 transition-colors">
            Ask Health AI
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
