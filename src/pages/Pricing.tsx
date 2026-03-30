import React from 'react';
import { motion } from 'framer-motion';
import { Check, Zap, Star, Crown } from 'lucide-react';
import { Link } from 'react-router-dom';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';

const plans = [
  {
    name: 'Basic',
    price: 0,
    period: 'Free forever',
    description: 'Perfect for occasional EV drivers who want access to the network.',
    icon: Zap,
    color: 'from-cyan-400 to-blue-500',
    popular: false,
    features: [
      'Access to all charging stations',
      'Real-time station availability',
      'Basic route planning',
      'Pay-per-use charging',
      'Email support',
    ],
    cta: 'Get Started Free',
  },
  {
    name: 'Pro',
    price: 499,
    period: '/month',
    description: 'For daily commuters who need priority access and savings.',
    icon: Star,
    color: 'from-ev-blue to-ev-green',
    popular: true,
    features: [
      'Everything in Basic',
      'Priority charging slots',
      '15% discount on all charges',
      'Advanced route planning',
      'Charging history & analytics',
      'Priority 24/7 support',
      'Reserve slots 24h ahead',
    ],
    cta: 'Start Pro Trial',
  },
  {
    name: 'Premium',
    price: 1499,
    period: '/month',
    description: 'For power users and fleet managers needing complete control.',
    icon: Crown,
    color: 'from-amber-400 to-orange-500',
    popular: false,
    features: [
      'Everything in Pro',
      '30% discount on all charges',
      'Unlimited reservations',
      'Fleet management dashboard',
      'API access for integrations',
      'Dedicated account manager',
      'Custom billing & invoicing',
      'White-label options',
    ],
    cta: 'Contact Sales',
  },
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.15 } },
};

const cardVariants = {
  hidden: { opacity: 0, y: 50 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { type: 'spring', damping: 15, stiffness: 200 },
  },
};

const Pricing: React.FC = () => {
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
          Simple, Transparent Pricing
        </motion.h1>
        <motion.p
          className="text-white/60 text-lg md:text-xl max-w-2xl mx-auto"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.7 }}
        >
          Choose the plan that fits your driving needs. No hidden fees, cancel anytime.
        </motion.p>
      </section>

      {/* Plans Grid */}
      <motion.section
        className="container px-4 pb-24 max-w-6xl mx-auto"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-stretch">
          {plans.map((plan) => (
            <motion.div
              key={plan.name}
              variants={cardVariants}
              className={`relative glass-card rounded-2xl p-8 flex flex-col ${
                plan.popular ? 'border-ev-blue/50 ring-1 ring-ev-blue/30 scale-[1.03]' : ''
              }`}
              whileHover={{
                y: -8,
                boxShadow: plan.popular
                  ? '0 0 40px rgba(30, 174, 219, 0.3)'
                  : '0 0 25px rgba(255,255,255,0.05)',
                transition: { type: 'spring', stiffness: 300 },
              }}
            >
              {/* Popular Badge */}
              {plan.popular && (
                <div className="absolute -top-3.5 left-1/2 -translate-x-1/2">
                  <span className="px-4 py-1 text-xs font-bold uppercase tracking-wider rounded-full bg-gradient-to-r from-ev-blue to-ev-green text-white shadow-lg">
                    Most Popular
                  </span>
                </div>
              )}

              {/* Icon */}
              <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${plan.color} flex items-center justify-center shadow-lg mb-5`}>
                <plan.icon className="w-6 h-6 text-white" />
              </div>

              {/* Name & Price */}
              <h3 className="text-white font-bold text-2xl mb-1">{plan.name}</h3>
              <div className="flex items-baseline gap-1 mb-2">
                {plan.price === 0 ? (
                  <span className="text-3xl font-extrabold text-white">Free</span>
                ) : (
                  <>
                    <span className="text-3xl font-extrabold text-white">₹{plan.price}</span>
                    <span className="text-white/40 text-sm">{plan.period}</span>
                  </>
                )}
              </div>
              <p className="text-white/50 text-sm mb-6">{plan.description}</p>

              {/* Features */}
              <ul className="space-y-3 mb-8 flex-1">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-2.5 text-sm text-white/70">
                    <Check className="w-4 h-4 text-ev-green flex-shrink-0 mt-0.5" />
                    {feature}
                  </li>
                ))}
              </ul>

              {/* CTA */}
              <Link to={plan.price === 0 ? '/signup' : '/contact'}>
                <motion.button
                  className={`w-full py-3 rounded-full font-medium text-white transition-opacity hover:opacity-90 ${
                    plan.popular
                      ? 'bg-gradient-to-r from-ev-blue to-ev-green'
                      : 'bg-white/10 border border-white/20'
                  }`}
                  whileTap={{ scale: 0.97 }}
                >
                  {plan.cta}
                </motion.button>
              </Link>
            </motion.div>
          ))}
        </div>
      </motion.section>

      <Footer />
    </div>
  );
};

export default Pricing;
