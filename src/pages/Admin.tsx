import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Shield, Users, MapPin, Activity, AlertTriangle } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';

// Admin access is restricted to this email
const ADMIN_EMAIL = 'bikshragubir@gmail.com';

// Dummy user data for display
const dummyUsers = [
  { id: '1', name: 'Raghubir Kumar', email: 'bikshragubir@gmail.com', role: 'Admin', joined: '2025-01-15', status: 'Active' },
  { id: '2', name: 'Priya Sharma', email: 'priya.sharma@gmail.com', role: 'User', joined: '2025-02-20', status: 'Active' },
  { id: '3', name: 'Amit Verma', email: 'amit.v@outlook.com', role: 'User', joined: '2025-03-05', status: 'Active' },
  { id: '4', name: 'Sneha Patel', email: 'sneha.p@gmail.com', role: 'User', joined: '2025-03-18', status: 'Inactive' },
  { id: '5', name: 'Vikram Singh', email: 'vikram.s@yahoo.com', role: 'User', joined: '2025-03-22', status: 'Active' },
];

// Dummy station data
const dummyStations = [
  { id: 'S001', name: 'Tata Power EV - City Center', location: 'Delhi', connectors: 4, status: 'Online', utilization: '78%' },
  { id: 'S002', name: 'EESL Charging Hub', location: 'Noida', connectors: 6, status: 'Online', utilization: '62%' },
  { id: 'S003', name: 'Statiq EV Station', location: 'Gurugram', connectors: 3, status: 'Maintenance', utilization: '0%' },
  { id: 'S004', name: 'ChargeZone - Industrial', location: 'Faridabad', connectors: 8, status: 'Online', utilization: '85%' },
  { id: 'S005', name: 'Fortum Charge', location: 'Chandigarh', connectors: 2, status: 'Online', utilization: '45%' },
];

const Admin: React.FC = () => {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'users' | 'stations'>('users');

  const isAdmin = user?.email === ADMIN_EMAIL;

  useEffect(() => {
    if (!loading && !user) {
      navigate('/login');
    }
  }, [user, loading, navigate]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-ev-blue border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen w-full overflow-x-hidden">
        <Navbar hasScrolled={true} />
        <div className="pt-32 pb-24 text-center px-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="max-w-md mx-auto glass-card p-8 rounded-2xl"
          >
            <AlertTriangle className="w-16 h-16 text-amber-400 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-white mb-2">Access Denied</h2>
            <p className="text-white/50 mb-6">
              You don't have admin privileges. Only authorized administrators can access this panel.
            </p>
            <button
              onClick={() => navigate('/')}
              className="px-6 py-2.5 rounded-full bg-gradient-to-r from-ev-blue to-ev-green text-white font-medium hover:opacity-90 transition-opacity"
            >
              Go Home
            </button>
          </motion.div>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full overflow-x-hidden">
      <Navbar hasScrolled={true} />

      <section className="pt-32 pb-8 px-4">
        <div className="max-w-6xl mx-auto">
          <motion.div
            className="flex items-center gap-3 mb-2"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
          >
            <Shield className="w-8 h-8 text-ev-blue" />
            <h1 className="text-3xl md:text-4xl font-bold text-white">Admin Dashboard</h1>
          </motion.div>
          <p className="text-white/50 pl-11">Manage users and monitor charging stations.</p>
        </div>
      </section>

      {/* Stats Row */}
      <section className="px-4 pb-8">
        <div className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: 'Total Users', value: '5', icon: Users, color: 'text-blue-400' },
            { label: 'Active Stations', value: '4', icon: MapPin, color: 'text-green-400' },
            { label: 'Online Now', value: '12', icon: Activity, color: 'text-cyan-400' },
            { label: 'Avg Utilization', value: '67%', icon: Activity, color: 'text-amber-400' },
          ].map((stat, i) => (
            <motion.div
              key={stat.label}
              className="glass-card p-4 rounded-xl"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
            >
              <stat.icon className={`w-5 h-5 ${stat.color} mb-2`} />
              <p className="text-2xl font-bold text-white">{stat.value}</p>
              <p className="text-white/40 text-xs">{stat.label}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Tabs */}
      <section className="px-4 pb-24">
        <div className="max-w-6xl mx-auto">
          <div className="flex gap-2 mb-6">
            {(['users', 'stations'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-5 py-2 rounded-full text-sm font-medium transition-all ${
                  activeTab === tab
                    ? 'bg-gradient-to-r from-ev-blue to-ev-green text-white'
                    : 'glass-button text-white/60 hover:text-white'
                }`}
              >
                {tab === 'users' ? 'Users' : 'Stations'}
              </button>
            ))}
          </div>

          {/* Users Table */}
          {activeTab === 'users' && (
            <motion.div
              className="glass-card rounded-xl overflow-hidden"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="border-b border-white/10">
                      <th className="px-6 py-4 text-xs uppercase tracking-wider text-white/40 font-medium">Name</th>
                      <th className="px-6 py-4 text-xs uppercase tracking-wider text-white/40 font-medium">Email</th>
                      <th className="px-6 py-4 text-xs uppercase tracking-wider text-white/40 font-medium">Role</th>
                      <th className="px-6 py-4 text-xs uppercase tracking-wider text-white/40 font-medium">Joined</th>
                      <th className="px-6 py-4 text-xs uppercase tracking-wider text-white/40 font-medium">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {dummyUsers.map((u) => (
                      <tr key={u.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                        <td className="px-6 py-4 text-sm text-white font-medium">{u.name}</td>
                        <td className="px-6 py-4 text-sm text-white/60">{u.email}</td>
                        <td className="px-6 py-4">
                          <span className={`text-xs px-2.5 py-1 rounded-full ${u.role === 'Admin' ? 'bg-amber-500/20 text-amber-400' : 'bg-blue-500/20 text-blue-400'}`}>
                            {u.role}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-sm text-white/50">{u.joined}</td>
                        <td className="px-6 py-4">
                          <span className={`text-xs px-2.5 py-1 rounded-full ${u.status === 'Active' ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}>
                            {u.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </motion.div>
          )}

          {/* Stations Table */}
          {activeTab === 'stations' && (
            <motion.div
              className="glass-card rounded-xl overflow-hidden"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="border-b border-white/10">
                      <th className="px-6 py-4 text-xs uppercase tracking-wider text-white/40 font-medium">ID</th>
                      <th className="px-6 py-4 text-xs uppercase tracking-wider text-white/40 font-medium">Station Name</th>
                      <th className="px-6 py-4 text-xs uppercase tracking-wider text-white/40 font-medium">Location</th>
                      <th className="px-6 py-4 text-xs uppercase tracking-wider text-white/40 font-medium">Connectors</th>
                      <th className="px-6 py-4 text-xs uppercase tracking-wider text-white/40 font-medium">Status</th>
                      <th className="px-6 py-4 text-xs uppercase tracking-wider text-white/40 font-medium">Utilization</th>
                    </tr>
                  </thead>
                  <tbody>
                    {dummyStations.map((s) => (
                      <tr key={s.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                        <td className="px-6 py-4 text-sm text-white/40 font-mono">{s.id}</td>
                        <td className="px-6 py-4 text-sm text-white font-medium">{s.name}</td>
                        <td className="px-6 py-4 text-sm text-white/60">{s.location}</td>
                        <td className="px-6 py-4 text-sm text-white/60">{s.connectors}</td>
                        <td className="px-6 py-4">
                          <span className={`text-xs px-2.5 py-1 rounded-full ${s.status === 'Online' ? 'bg-green-500/20 text-green-400' : 'bg-amber-500/20 text-amber-400'}`}>
                            {s.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-sm text-white/60">{s.utilization}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </motion.div>
          )}
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Admin;
