import { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { readJSON, writeJSON } from '../utils/storage';
import { ensureDemoBookingsSeeded } from '../utils/demoStorage';

const BookingContext = createContext(null);
const BOOKINGS_KEY = 'medicare_bookings';

export function BookingProvider({ children }) {
  const [bookings, setBookings] = useState([]);

  useEffect(() => {
    // Seed demo bookings once, inside React lifecycle (not module scope).
    ensureDemoBookingsSeeded();
    const stored = readJSON(BOOKINGS_KEY, []);
    setBookings(Array.isArray(stored) ? stored : []);
  }, []);

  const saveBookings = useCallback((newBookings) => {
    setBookings(newBookings);
    writeJSON(BOOKINGS_KEY, newBookings);
  }, []);

  const addBooking = useCallback((booking) => {
    const isDuplicate = bookings.some(
      (b) =>
        String(b.doctorId) === String(booking.doctorId) &&
        b.date === booking.date &&
        b.time === booking.time &&
        b.status !== 'cancelled'
    );

    if (isDuplicate) {
      return { success: false, error: 'This time slot is already booked' };
    }

    const newBooking = {
      id: `booking-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      ...booking,
      status: 'confirmed',
      createdAt: new Date().toISOString(),
    };

    const updated = [...bookings, newBooking];
    saveBookings(updated);
    return { success: true, booking: newBooking };
  }, [bookings, saveBookings]);

  const cancelBooking = useCallback((bookingId) => {
    const updated = bookings.map((b) =>
      b.id === bookingId ? { ...b, status: 'cancelled' } : b
    );
    saveBookings(updated);
  }, [bookings, saveBookings]);

  const acceptBooking = useCallback((bookingId) => {
    const updated = bookings.map((b) =>
      b.id === bookingId ? { ...b, status: 'accepted' } : b
    );
    saveBookings(updated);
  }, [bookings, saveBookings]);

  const getUserBookings = useCallback((userId) => {
    return bookings.filter((b) => b.patientId === userId);
  }, [bookings]);

  const getDoctorBookings = useCallback((doctorId) => {
    return bookings.filter((b) => String(b.doctorId) === String(doctorId));
  }, [bookings]);

  const getAllBookings = useCallback(() => {
    return bookings;
  }, [bookings]);

  const isSlotBooked = useCallback((doctorId, date, time) => {
    return bookings.some(
      (b) =>
        String(b.doctorId) === String(doctorId) &&
        b.date === date &&
        b.time === time &&
        b.status !== 'cancelled'
    );
  }, [bookings]);

  const value = useMemo(
    () => ({
      bookings,
      addBooking,
      cancelBooking,
      acceptBooking,
      getUserBookings,
      getDoctorBookings,
      getAllBookings,
      isSlotBooked,
    }),
    [bookings, addBooking, cancelBooking, acceptBooking, getUserBookings, getDoctorBookings, getAllBookings, isSlotBooked]
  );

  return <BookingContext.Provider value={value}>{children}</BookingContext.Provider>;
}

export function useBooking() {
  const context = useContext(BookingContext);
  if (!context) {
    throw new Error('useBooking must be used within a BookingProvider');
  }
  return context;
}
