import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Phone, Mail, MapPin, Send } from 'lucide-react';
import { toast } from 'sonner';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';

const Contact: React.FC = () => {
  const [form, setForm] = useState({ name: '', email: '', message: '' });
  const [sending, setSending] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.message) {
      toast.error('Please fill in all fields');
      return;
    }
    setSending(true);
    // Simulate submit
    setTimeout(() => {
      toast.success('Message sent! We\'ll get back to you soon.');
      setForm({ name: '', email: '', message: '' });
      setSending(false);
    }, 1200);
  };

  const contactInfo = [
    {
      icon: Phone,
      label: 'Phone',
      value: '+91 8700933698',
      href: 'tel:+918700933698',
      color: 'from-green-400 to-emerald-500',
    },
    {
      icon: Mail,
      label: 'Email',
      value: 'bikashragubir@gmail.com',
      href: 'mailto:bikashragubir@gmail.com',
      color: 'from-ev-blue to-cyan-400',
    },
    {
      icon: MapPin,
      label: 'Office',
      value: 'A-216,Gali no-27,3rd Floor,New Ashok nagar,New Delhi, 110096, India',
      href: '#',
      color: 'from-purple-400 to-pink-500',
    },
  ];

  return (
    <div className="min-h-screen w-full overflow-x-hidden">
      <Navbar hasScrolled={true} />

      {/* Header */}
      <section className="pt-32 pb-12 text-center px-4">
        <motion.h1
          className="text-4xl md:text-6xl font-bold gradient-text mb-4"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
        >
          Get in Touch
        </motion.h1>
        <motion.p
          className="text-white/60 text-lg md:text-xl max-w-2xl mx-auto"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.7 }}
        >
          Have a question or need support? We'd love to hear from you.
        </motion.p>
      </section>

      {/* Content */}
      <section className="container px-4 pb-24 max-w-5xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
          {/* Contact Info Cards */}
          <motion.div
            className="space-y-5"
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4, duration: 0.6 }}
          >
            <h2 className="text-2xl font-bold text-white mb-6">Contact Details</h2>

            {contactInfo.map((item) => (
              <a
                key={item.label}
                href={item.href}
                className="glass-card p-5 rounded-xl flex items-center gap-4 group hover:border-white/20 transition-colors block"
              >
                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${item.color} flex items-center justify-center shadow-lg flex-shrink-0`}>
                  <item.icon className="w-5 h-5 text-white" />
                </div>
                <div>
                  <p className="text-white/40 text-xs uppercase tracking-wider">{item.label}</p>
                  <p className="text-white font-medium group-hover:text-ev-blue transition-colors">{item.value}</p>
                </div>
              </a>
            ))}

            <div className="glass-card p-5 rounded-xl mt-6">
              <h3 className="text-white font-semibold mb-2">Business Hours</h3>
              <p className="text-white/50 text-sm">Monday – Saturday: 9:00 AM – 6:00 PM IST</p>
              <p className="text-white/50 text-sm">Sunday: Closed</p>
            </div>
          </motion.div>

          {/* Contact Form */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.5, duration: 0.6 }}
          >
            <h2 className="text-2xl font-bold text-white mb-6">Send a Message</h2>
            <form onSubmit={handleSubmit} className="glass-card p-6 rounded-xl space-y-5">
              <div>
                <label className="block text-white/70 text-sm mb-1.5">Your Name</label>
                <input
                  type="text"
                  className="w-full glass-input px-4 py-3 rounded-lg text-white placeholder-white/30 bg-white/5 border border-white/10 focus:border-ev-blue focus:outline-none transition-colors"
                  placeholder="John Doe"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-white/70 text-sm mb-1.5">Email Address</label>
                <input
                  type="email"
                  className="w-full glass-input px-4 py-3 rounded-lg text-white placeholder-white/30 bg-white/5 border border-white/10 focus:border-ev-blue focus:outline-none transition-colors"
                  placeholder="you@example.com"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-white/70 text-sm mb-1.5">Message</label>
                <textarea
                  rows={5}
                  className="w-full glass-input px-4 py-3 rounded-lg text-white placeholder-white/30 bg-white/5 border border-white/10 focus:border-ev-blue focus:outline-none transition-colors resize-none"
                  placeholder="Tell us how we can help..."
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                />
              </div>
              <motion.button
                type="submit"
                disabled={sending}
                className="w-full py-3 rounded-full bg-gradient-to-r from-ev-blue to-ev-green text-white font-medium hover:opacity-90 transition-opacity flex items-center justify-center gap-2 disabled:opacity-50"
                whileTap={{ scale: 0.97 }}
              >
                {sending ? (
                  <>
                    <div className="w-4 h-4 border-2 border-t-transparent border-white rounded-full animate-spin" />
                    Sending…
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    Send Message
                  </>
                )}
              </motion.button>
            </form>
          </motion.div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Contact;
