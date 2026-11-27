import { createContext, useContext, useState, useEffect, useCallback } from 'react';

const BookingContext = createContext(null);

export function BookingProvider({ children }) {
  const [bookings, setBookings] = useState([]);

  useEffect(() => {
    const stored = localStorage.getItem('medicare_bookings');
    if (stored) {
      try {
        setBookings(JSON.parse(stored));
      } catch {
        localStorage.removeItem('medicare_bookings');
      }
    }
  }, []);

  const saveBookings = useCallback((newBookings) => {
    setBookings(newBookings);
    localStorage.setItem('medicare_bookings', JSON.stringify(newBookings));
  }, []);

  const addBooking = useCallback((booking) => {
    // Check for duplicate bookings
    const isDuplicate = bookings.some(
      (b) =>
        b.doctorId === booking.doctorId &&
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
    return bookings.filter((b) => b.doctorId === doctorId);
  }, [bookings]);

  const getAllBookings = useCallback(() => {
    return bookings;
  }, [bookings]);

  const isSlotBooked = useCallback((doctorId, date, time) => {
    return bookings.some(
      (b) =>
        b.doctorId === doctorId &&
        b.date === date &&
        b.time === time &&
        b.status !== 'cancelled'
    );
  }, [bookings]);

  return (
    <BookingContext.Provider
      value={{
        bookings,
        addBooking,
        cancelBooking,
        acceptBooking,
        getUserBookings,
        getDoctorBookings,
        getAllBookings,
        isSlotBooked,
      }}
    >
      {children}
    </BookingContext.Provider>
  );
}

export function useBooking() {
  const context = useContext(BookingContext);
  if (!context) {
    throw new Error('useBooking must be used within a BookingProvider');
  }
  return context;
}
