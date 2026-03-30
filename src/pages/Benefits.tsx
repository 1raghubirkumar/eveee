import React from 'react';
import { motion } from 'framer-motion';
import { Zap, MapPin, Clock, Shield, Leaf, CreditCard, Smartphone, Users } from 'lucide-react';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';

const benefits = [
  {
    icon: Zap,
    title: 'Ultra-Fast Charging',
    description: 'Access stations with up to 150 kW DC fast charging, getting you back on the road in under 30 minutes.',
    color: 'from-yellow-400 to-orange-500',
  },
  {
    icon: MapPin,
    title: 'Nationwide Network',
    description: 'Thousands of charging stations across India, covering highways, cities, and rural areas.',
    color: 'from-ev-blue to-cyan-400',
  },
  {
    icon: Clock,
    title: 'Real-Time Availability',
    description: 'See live status of every charger — know which stations are free before you arrive.',
    color: 'from-purple-400 to-pink-500',
  },
  {
    icon: Shield,
    title: 'Secure Booking',
    description: 'Reserve your charging slot in advance so you never have to wait in line.',
    color: 'from-green-400 to-emerald-500',
  },
  {
    icon: Leaf,
    title: 'Eco-Friendly Impact',
    description: 'Track your carbon savings with every charge. Contribute to a greener planet with every trip.',
    color: 'from-emerald-400 to-teal-500',
  },
  {
    icon: CreditCard,
    title: 'Transparent Pricing',
    description: 'No hidden fees. See per-kWh pricing upfront and pay seamlessly through the app.',
    color: 'from-blue-400 to-indigo-500',
  },
  {
    icon: Smartphone,
    title: 'Smart Navigation',
    description: 'Integrated maps guide you to the nearest available charger with turn-by-turn directions.',
    color: 'from-pink-400 to-rose-500',
  },
  {
    icon: Users,
    title: 'Community Reviews',
    description: 'Read ratings and reviews from fellow EV drivers to pick the best stations near you.',
    color: 'from-amber-400 to-yellow-500',
  },
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1 },
  },
};

const cardVariants = {
  hidden: { opacity: 0, y: 40 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { type: 'spring', damping: 15, stiffness: 200 },
  },
};

const Benefits: React.FC = () => {
  return (
    <div className="min-h-screen w-full overflow-x-hidden">
      <Navbar hasScrolled={true} />

      {/* Hero */}
      <section className="pt-32 pb-16 text-center px-4">
        <motion.h1
          className="text-4xl md:text-6xl font-bold gradient-text mb-4"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
        >
          Why Choose Evee?
        </motion.h1>
        <motion.p
          className="text-white/60 text-lg md:text-xl max-w-2xl mx-auto"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.7 }}
        >
          Everything you need for a seamless EV charging experience — all in one platform.
        </motion.p>
      </section>

      {/* Benefits Grid */}
      <motion.section
        className="container px-4 pb-24 max-w-6xl mx-auto"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {benefits.map((benefit) => (
            <motion.div
              key={benefit.title}
              variants={cardVariants}
              className="glass-card p-6 flex flex-col items-start gap-4 group hover:border-white/20 transition-colors"
              whileHover={{
                y: -6,
                boxShadow: '0 0 30px rgba(30, 174, 219, 0.25)',
                transition: { type: 'spring', stiffness: 300, damping: 20 },
              }}
            >
              {/* Icon */}
              <div
                className={`w-12 h-12 rounded-xl bg-gradient-to-br ${benefit.color} flex items-center justify-center shadow-lg`}
              >
                <benefit.icon className="w-6 h-6 text-white" />
              </div>

              {/* Text */}
              <h3 className="text-white font-semibold text-lg leading-tight">
                {benefit.title}
              </h3>
              <p className="text-white/50 text-sm leading-relaxed">
                {benefit.description}
              </p>
            </motion.div>
          ))}
        </div>
      </motion.section>

      {/* CTA */}
      <section className="pb-24 text-center px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <h2 className="text-2xl md:text-3xl font-bold text-white mb-4">
            Ready to get started?
          </h2>
          <p className="text-white/50 mb-8 max-w-lg mx-auto">
            Find your nearest charging station and book a slot in seconds.
          </p>
          <a
            href="/"
            className="inline-block px-8 py-4 text-lg font-medium rounded-full bg-gradient-to-r from-ev-blue to-ev-green text-white hover:opacity-90 transition-opacity"
          >
            Find Stations Now
          </a>
        </motion.div>
      </section>

      <Footer />
    </div>
  );
};

export default Benefits;
