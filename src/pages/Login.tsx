import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Facebook, Twitter, Linkedin, Mail } from "lucide-react";
import { useAuth } from '@/hooks/useAuth';

const GoogleIcon = () => (
  <svg viewBox="0 0 24 24" width="20" height="20" xmlns="http://www.w3.org/2000/svg">
    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4"/>
    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
  </svg>
);

const Login: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const { signIn, signInWithGoogle } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      toast.error("Please fill all required fields");
      return;
    }

    setIsLoading(true);

    try {
      await signIn(email, password);
      toast.success("Successfully logged in!");
      navigate('/');
    } catch (error: any) {
      console.error("Login error:", error);
      toast.error(error.message || "Failed to login. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };
  
  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: { 
      y: 0, 
      opacity: 1,
      transition: { 
        type: "spring",
        damping: 12
      }
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4">
      <motion.div
        className="glass-card p-8 max-w-md w-full mx-auto rounded-2xl"
        initial="hidden"
        animate="visible"
        variants={containerVariants}
      >
        <Link to="/" className="block mb-8 text-center">
          <motion.div 
            className="inline-block"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <h2 className="text-2xl font-bold gradient-text">Evee</h2>
          </motion.div>
        </Link>

        <motion.h1 
          className="text-3xl font-bold text-center mb-8 text-white"
          variants={itemVariants}
        >
          Welcome Back
        </motion.h1>
        
        <motion.form onSubmit={handleSubmit} className="space-y-6" variants={itemVariants}>
          <div className="space-y-2">
            <Label htmlFor="email" className="text-white">Email</Label>
            <Input
              id="email"
              type="email"
              placeholder="your@email.com"
              className="glass-input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <Label htmlFor="password" className="text-white">Password</Label>
              <Link 
                to="/reset-password" 
                className="text-ev-blue text-sm hover:underline"
              >
                Forgot Password?
              </Link>
            </div>
            <Input
              id="password"
              type="password"
              placeholder="••••••••"
              className="glass-input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          
          <Button 
            type="submit" 
            className="w-full bg-gradient-to-r from-ev-blue to-ev-green hover:opacity-90 font-medium py-2 rounded-full transition-all duration-300"
            disabled={isLoading}
          >
            {isLoading ? (
              <div className="flex items-center justify-center">
                <div className="w-5 h-5 border-2 border-t-transparent border-white rounded-full animate-spin mr-2" />
                <span>Logging in...</span>
              </div>
            ) : (
              "Sign In"
            )}
          </Button>
        </motion.form>
        
        <motion.div 
          className="mt-8 text-center"
          variants={itemVariants}
        >
          <p className="text-white/70 mb-4">Or continue with</p>
          
          {/* Google Sign-In Button */}
          <motion.button
            className="w-full flex items-center justify-center gap-3 px-4 py-3 mb-4 rounded-full border border-white/20 bg-white/5 backdrop-blur-sm text-white font-medium hover:bg-white/10 transition-colors"
            whileHover={{ scale: 1.02, y: -2 }}
            whileTap={{ scale: 0.98 }}
            onClick={async () => {
              try {
                await signInWithGoogle();
              } catch (error: any) {
                toast.error(error.message || 'Google sign-in failed');
              }
            }}
          >
            <GoogleIcon />
            Continue with Google
          </motion.button>

          <div className="flex justify-center space-x-4">
            {[
              { icon: <Facebook size={18} />, name: "Facebook" },
              { icon: <Twitter size={18} />, name: "Twitter" },
              { icon: <Linkedin size={18} />, name: "LinkedIn" },
              { icon: <Mail size={18} />, name: "Email" },
            ].map((provider) => (
              <motion.button
                key={provider.name}
                className="glass-button w-10 h-10 flex items-center justify-center rounded-full"
                whileHover={{ scale: 1.05, y: -3 }}
                whileTap={{ scale: 0.95 }}
                aria-label={`Sign in with ${provider.name}`}
                onClick={() => toast.info(`${provider.name} login coming soon!`)}
              >
                {provider.icon}
              </motion.button>
            ))}
          </div>
        </motion.div>
        
        <motion.div 
          className="mt-8 text-center" 
          variants={itemVariants}
        >
          <p className="text-white/70">
            Don't have an account?{" "}
            <Link to="/signup" className="text-ev-blue hover:underline">
              Sign Up
            </Link>
          </p>
        </motion.div>
      </motion.div>
      
      <motion.p 
        className="mt-8 text-white/40 text-sm"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.2 }}
      >
        © 2025 Evee. All rights reserved.
      </motion.p>
    </div>
  );
};

export default Login;
