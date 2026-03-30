import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MapPin, Zap, Clock, Calendar, CreditCard, Trash2, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';

// Booking stored in localStorage
export interface SavedBooking {
  id: string;
  stationId: string;
  stationName: string;
  stationAddress?: string;
  date: string;
  timeSlot: string;
  duration: number;
  connectorType: string;
  estimatedCost: number;
  createdAt: string;
  status: 'confirmed' | 'completed' | 'cancelled';
}

// Helper to load bookings from localStorage
export function getBookings(): SavedBooking[] {
  try {
    const raw = localStorage.getItem('evee_bookings');
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

// Helper to save a new booking
export function addBooking(booking: Omit<SavedBooking, 'id' | 'createdAt' | 'status'>): SavedBooking {
  const bookings = getBookings();
  const newBooking: SavedBooking = {
    ...booking,
    id: `BK-${Date.now().toString(36).toUpperCase()}`,
    createdAt: new Date().toISOString(),
    status: 'confirmed',
  };
  bookings.unshift(newBooking);
  localStorage.setItem('evee_bookings', JSON.stringify(bookings));
  return newBooking;
}

const Booking: React.FC = () => {
  const [bookings, setBookings] = useState<SavedBooking[]>([]);

  useEffect(() => {
    setBookings(getBookings());
  }, []);

  const handleCancel = (id: string) => {
    const updated = bookings.map((b) =>
      b.id === id ? { ...b, status: 'cancelled' as const } : b,
    );
    setBookings(updated);
    localStorage.setItem('evee_bookings', JSON.stringify(updated));
  };

  const handleDelete = (id: string) => {
    const updated = bookings.filter((b) => b.id !== id);
    setBookings(updated);
    localStorage.setItem('evee_bookings', JSON.stringify(updated));
  };

  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  };

  const formatTime = (slot: string) => {
    const [h, m] = slot.split(':');
    const hour = parseInt(h);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const h12 = hour % 12 || 12;
    return `${h12}:${m} ${ampm}`;
  };

  const statusColor = {
    confirmed: 'bg-green-500/20 text-green-400',
    completed: 'bg-blue-500/20 text-blue-400',
    cancelled: 'bg-red-500/20 text-red-400',
  };

  return (
    <div className="min-h-screen w-full overflow-x-hidden">
      <Navbar hasScrolled={true} />

      <section className="pt-32 pb-8 text-center px-4">
        <motion.h1
          className="text-4xl md:text-5xl font-bold gradient-text mb-3"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          My Bookings
        </motion.h1>
        <motion.p
          className="text-white/50 text-base max-w-lg mx-auto"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.6 }}
        >
          View and manage your EV charging station bookings.
        </motion.p>
      </section>

      <section className="container px-4 pb-24 max-w-3xl mx-auto">
        {bookings.length === 0 ? (
          /* Empty State */
          <motion.div
            className="glass-card rounded-2xl p-10 text-center"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
          >
            <motion.div
              className="w-20 h-20 mx-auto mb-5 rounded-2xl bg-gradient-to-br from-ev-blue/20 to-ev-green/20 flex items-center justify-center"
              animate={{ scale: [1, 1.05, 1] }}
              transition={{ duration: 2, repeat: Infinity }}
            >
              <Zap className="w-9 h-9 text-ev-blue" />
            </motion.div>
            <h2 className="text-xl font-bold text-white mb-2">No Bookings Yet</h2>
            <p className="text-white/40 mb-6 text-sm max-w-sm mx-auto">
              Head to the map, find a charging station, and book a slot — your bookings will appear here.
            </p>
            <Link to="/">
              <motion.button
                className="px-6 py-2.5 rounded-full bg-gradient-to-r from-ev-blue to-ev-green text-white font-medium text-sm inline-flex items-center gap-2"
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
              >
                Find Stations <ArrowRight className="w-4 h-4" />
              </motion.button>
            </Link>
          </motion.div>
        ) : (
          /* Booking Cards */
          <div className="space-y-4">
            <AnimatePresence>
              {bookings.map((booking, i) => (
                <motion.div
                  key={booking.id}
                  className="glass-card rounded-xl p-5 border border-white/5"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: -50 }}
                  transition={{ delay: i * 0.08 }}
                  layout
                >
                  {/* Top Row */}
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h3 className="text-white font-semibold text-base">{booking.stationName}</h3>
                      {booking.stationAddress && (
                        <p className="text-white/30 text-xs flex items-center gap-1 mt-0.5">
                          <MapPin className="w-3 h-3" /> {booking.stationAddress}
                        </p>
                      )}
                    </div>
                    <span className={`text-[10px] px-2.5 py-1 rounded-full uppercase font-bold tracking-wider ${statusColor[booking.status]}`}>
                      {booking.status}
                    </span>
                  </div>

                  {/* Info Grid */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
                    <div className="bg-white/5 rounded-lg p-2.5">
                      <p className="text-white/30 text-[10px] flex items-center gap-1 mb-0.5">
                        <Calendar className="w-2.5 h-2.5" /> Date
                      </p>
                      <p className="text-white text-xs font-medium">{formatDate(booking.date)}</p>
                    </div>
                    <div className="bg-white/5 rounded-lg p-2.5">
                      <p className="text-white/30 text-[10px] flex items-center gap-1 mb-0.5">
                        <Clock className="w-2.5 h-2.5" /> Time
                      </p>
                      <p className="text-white text-xs font-medium">{formatTime(booking.timeSlot)}</p>
                    </div>
                    <div className="bg-white/5 rounded-lg p-2.5">
                      <p className="text-white/30 text-[10px] flex items-center gap-1 mb-0.5">
                        <Zap className="w-2.5 h-2.5" /> Connector
                      </p>
                      <p className="text-white text-xs font-medium">{booking.connectorType || '—'}</p>
                    </div>
                    <div className="bg-white/5 rounded-lg p-2.5">
                      <p className="text-white/30 text-[10px] flex items-center gap-1 mb-0.5">
                        <CreditCard className="w-2.5 h-2.5" /> Cost
                      </p>
                      <p className="text-white text-xs font-medium">₹{booking.estimatedCost.toFixed(0)}</p>
                    </div>
                  </div>

                  {/* Footer */}
                  <div className="flex items-center justify-between">
                    <p className="text-white/20 text-[10px]">
                      Booked {formatDate(booking.createdAt)} · {booking.duration}h session · ID: {booking.id}
                    </p>
                    <div className="flex gap-2">
                      {booking.status === 'confirmed' && (
                        <motion.button
                          className="text-xs px-3 py-1.5 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/20 transition-colors"
                          onClick={() => handleCancel(booking.id)}
                          whileTap={{ scale: 0.95 }}
                        >
                          Cancel
                        </motion.button>
                      )}
                      {booking.status === 'cancelled' && (
                        <motion.button
                          className="text-xs px-2 py-1.5 rounded-lg bg-white/5 text-white/30 hover:text-white/60 transition-colors"
                          onClick={() => handleDelete(booking.id)}
                          whileTap={{ scale: 0.95 }}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </motion.button>
                      )}
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </section>

      <Footer />
    </div>
  );
};

export default Booking;