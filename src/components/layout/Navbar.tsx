
import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from "@/components/ui/button";
import SearchBar from "../SearchBar";
import { Menu, User, Sun, Moon, LogOut, ChevronDown } from "lucide-react";
import { toast } from "sonner";
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';

interface NavbarProps {
  hasScrolled?: boolean;
}

const Navbar: React.FC<NavbarProps> = ({ 
  hasScrolled = false
}) => {
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const profileRef = useRef<HTMLDivElement>(null);
  const { user, signOut } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme) {
      setIsDarkMode(savedTheme === 'dark');
      document.documentElement.classList.toggle('light-mode', savedTheme !== 'dark');
    } else {
      setIsDarkMode(true);
    }
  }, []);

  // Close profile dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setIsProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const toggleDarkMode = () => {
    const newMode = !isDarkMode;
    setIsDarkMode(newMode);
    localStorage.setItem('theme', newMode ? 'dark' : 'light');
    document.documentElement.classList.toggle('light-mode', !newMode);
    toast.success(`${newMode ? 'Dark' : 'Light'} mode activated`);
  };

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  const handleSignOut = async () => {
    try {
      await signOut();
      setIsProfileOpen(false);
      toast.success('Signed out successfully');
      navigate('/');
    } catch {
      toast.error('Failed to sign out');
    }
  };

  // Extract user display info from Supabase user metadata
  const displayName = user?.user_metadata?.full_name || user?.user_metadata?.name || user?.email?.split('@')[0] || 'User';
  const avatarUrl = user?.user_metadata?.avatar_url || user?.user_metadata?.picture || null;
  const userEmail = user?.email || '';

  const navVariants = {
    hidden: { y: -20, opacity: 0 },
    visible: { 
      y: 0, 
      opacity: 1,
      transition: { 
        type: "spring",
        stiffness: 300,
        damping: 20,
        staggerChildren: 0.1
      }
    }
  };
  
  const itemVariants = {
    hidden: { y: -20, opacity: 0 },
    visible: { 
      y: 0, 
      opacity: 1,
      transition: { type: "spring", stiffness: 300, damping: 20 }
    }
  };

  return (
    <motion.nav 
      className={`fixed top-0 left-0 right-0 z-50 ${
        hasScrolled 
          ? 'glass-card bg-black/40 backdrop-blur-lg border-b border-white/10' 
          : 'bg-transparent backdrop-blur-none'
      } px-4 py-3 mx-0 md:mx-4 md:mt-4 flex items-center justify-between transition-all duration-500`}
      initial="hidden"
      animate="visible"
      variants={navVariants}
    >
      <motion.div className="flex items-center" variants={itemVariants}>
        <motion.div 
          className="mr-3"
          whileHover={{ 
            rotate: [0, -10, 10, -10, 0],
            transition: { duration: 0.5 }
          }}
        >
          <motion.svg 
            className="w-8 h-8" 
            viewBox="0 0 24 24" 
            fill="none" 
            xmlns="http://www.w3.org/2000/svg"
            initial={{ scale: 0 }}
            animate={{ scale: 1, rotate: 360 }}
            transition={{ 
              type: "spring", 
              stiffness: 260, 
              damping: 20,
              delay: 0.2
            }}
          >
            <motion.path 
              d="M8 3V8M16 3V8M7 16H9M15 16H17M11 11H13M11 15H13M7 12H9M15 12H17M5 21H19C20.1046 21 21 20.1046 21 19V7C21 5.89543 20.1046 5 19 5H5C3.89543 5 3 5.89543 3 7V19C3 20.1046 3.89543 21 5 21Z" 
              className="stroke-ev-blue" 
              strokeWidth="2" 
              strokeLinecap="round" 
              strokeLinejoin="round"
              initial={{ pathLength: 0, opacity: 0 }}
              animate={{ pathLength: 1, opacity: 1 }}
              transition={{ duration: 1, delay: 0.5 }}
            />
          </motion.svg>
        </motion.div>
        <motion.h1 
          className="text-lg font-bold gradient-text hidden sm:block"
          variants={itemVariants}
        >
          Evee
        </motion.h1>
      </motion.div>
      
      <motion.div 
        className="hidden md:flex items-center gap-4 flex-grow max-w-md mx-4"
        variants={itemVariants}
      >
        <SearchBar />
      </motion.div>
      
      <motion.div 
        className="flex items-center gap-3"
        variants={itemVariants}
      >
        {/* Dark Mode Toggle */}
        <motion.div className="relative">
          <motion.button
            className="glass-button rounded-full w-10 h-10 flex items-center justify-center"
            onClick={toggleDarkMode}
            whileHover={{ 
              boxShadow: isDarkMode 
                ? "0 0 15px 5px rgba(30, 174, 219, 0.4)" 
                : "0 0 15px 5px rgba(255, 166, 0, 0.4)" 
            }}
            whileTap={{ scale: 0.9 }}
          >
            <motion.div
              initial={false}
              animate={{ rotate: isDarkMode ? 0 : 180 }}
              transition={{ type: "spring", stiffness: 200, damping: 10 }}
            >
              {isDarkMode ? (
                <Moon className="h-5 w-5 text-white" />
              ) : (
                <Sun className="h-5 w-5 text-white" />
              )}
            </motion.div>
          </motion.button>
        </motion.div>
        
        {/* User Button / Profile Dropdown */}
        {user ? (
          <div className="relative" ref={profileRef}>
            <motion.button
              className="flex items-center gap-2 glass-button rounded-full px-3 py-1.5"
              onClick={() => setIsProfileOpen(!isProfileOpen)}
              whileTap={{ scale: 0.95 }}
            >
              {avatarUrl ? (
                <img
                  src={avatarUrl}
                  alt={displayName}
                  className="w-7 h-7 rounded-full object-cover border border-white/20"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <div className="w-7 h-7 rounded-full bg-gradient-to-br from-ev-blue to-ev-green flex items-center justify-center text-white text-xs font-bold">
                  {displayName.charAt(0).toUpperCase()}
                </div>
              )}
              <span className="text-white text-sm font-medium hidden sm:block max-w-[100px] truncate">
                {displayName}
              </span>
              <ChevronDown className={`w-3.5 h-3.5 text-white/60 transition-transform ${isProfileOpen ? 'rotate-180' : ''}`} />
            </motion.button>

            {/* Profile Dropdown */}
            <AnimatePresence>
              {isProfileOpen && (
                <motion.div
                  className="absolute right-0 top-full mt-2 w-64 glass-card rounded-xl border border-white/10 shadow-2xl overflow-hidden z-50"
                  initial={{ opacity: 0, y: -8, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -8, scale: 0.95 }}
                  transition={{ type: "spring", stiffness: 300, damping: 25 }}
                >
                  {/* User Info */}
                  <div className="p-4 border-b border-white/10">
                    <div className="flex items-center gap-3">
                      {avatarUrl ? (
                        <img src={avatarUrl} alt={displayName} className="w-10 h-10 rounded-full object-cover border border-white/20" referrerPolicy="no-referrer" />
                      ) : (
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-ev-blue to-ev-green flex items-center justify-center text-white font-bold">
                          {displayName.charAt(0).toUpperCase()}
                        </div>
                      )}
                      <div className="flex-1 min-w-0">
                        <p className="text-white font-semibold text-sm truncate">{displayName}</p>
                        <p className="text-white/50 text-xs truncate">{userEmail}</p>
                      </div>
                    </div>
                  </div>

                  {/* Menu Items */}
                  <div className="p-2">
                    <Link
                      to="/booking"
                      onClick={() => setIsProfileOpen(false)}
                      className="flex items-center gap-2 px-3 py-2 text-sm text-white/80 hover:text-white hover:bg-white/5 rounded-lg transition-colors"
                    >
                      My Bookings
                    </Link>
                    <button
                      onClick={handleSignOut}
                      className="flex items-center gap-2 px-3 py-2 text-sm text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-lg transition-colors w-full text-left"
                    >
                      <LogOut className="w-4 h-4" />
                      Sign Out
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        ) : (
          <motion.div whileTap={{ scale: 0.9 }}>
            <Link to="/login">
              <Button 
                variant="ghost" 
                size="icon" 
                className="glass-button rounded-full w-10 h-10"
              >
                <motion.div
                  whileHover={{ scale: 1.1, rotate: 5 }}
                  transition={{ type: "spring", stiffness: 400, damping: 10 }}
                >
                  <User className="h-5 w-5 text-white" />
                </motion.div>
              </Button>
            </Link>
          </motion.div>
        )}
        
        {/* Menu Button (Mobile) */}
        <motion.div 
          className="md:hidden"
          whileTap={{ scale: 0.9 }}
        >
          <Button 
            variant="ghost" 
            size="icon"
            className="glass-button rounded-full w-10 h-10"
            onClick={toggleMenu}
          >
            <motion.div
              animate={{ rotate: isMenuOpen ? 90 : 0 }}
              transition={{ duration: 0.3 }}
              whileHover={{ 
                rotate: [0, 10, -10, 0],
                transition: { duration: 0.3 }
              }}
            >
              <Menu className="h-5 w-5 text-white" />
            </motion.div>
          </Button>
        </motion.div>
      </motion.div>

      {/* Mobile menu */}
      {isMenuOpen && (
        <motion.div 
          className="absolute top-full left-0 right-0 glass-card mt-2 p-4 flex flex-col gap-2 md:hidden"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ type: "spring", stiffness: 200, damping: 20 }}
        >
          <Link to="/" className="text-white hover:text-ev-blue transition-colors p-2">Home</Link>
          <Link to="/pricing" className="text-white hover:text-ev-blue transition-colors p-2">Pricing</Link>
          <Link to="/contact" className="text-white hover:text-ev-blue transition-colors p-2">Contact</Link>
          <Link to="/booking" className="text-white hover:text-ev-blue transition-colors p-2">Booking</Link>
          {user ? (
            <button onClick={handleSignOut} className="text-red-400 hover:text-red-300 transition-colors p-2 text-left">Sign Out</button>
          ) : (
            <Link to="/login" className="text-white hover:text-ev-blue transition-colors p-2">Login / Sign Up</Link>
          )}
        </motion.div>
      )}
    </motion.nav>
  );
};

export default Navbar;
