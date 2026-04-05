import React, { createContext, useContext, useState, useEffect } from 'react';

const BookingContext = createContext();

export const useBooking = () => useContext(BookingContext);

export const BookingProvider = ({ children }) => {
  const [appointments, setAppointments] = useState(() => {
    const saved = localStorage.getItem('mediquick_appointments');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem('mediquick_appointments', JSON.stringify(appointments));
  }, [appointments]);

  const bookAppointment = (doctor, hospital, date, time) => {
    const newApt = {
      id: `apt-${Date.now()}`,
      doctor: doctor.name,
      spec: doctor.specialty,
      hospital: hospital.name,
      time: `${date}, ${time}`,
      status: 'Upcoming',
      createdAt: new Date().toISOString()
    };
    setAppointments(prev => [...prev, newApt]);
    return newApt;
  };

  const cancelAppointment = (id) => {
    setAppointments(prev => prev.filter(a => a.id !== id));
  };

  return (
    <BookingContext.Provider value={{ appointments, bookAppointment, cancelAppointment }}>
      {children}
    </BookingContext.Provider>
  );
};
