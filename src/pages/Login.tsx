import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Car, ArrowRight, ShieldCheck, Sparkles } from 'lucide-react';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { Button } from '../components/ui/Button';
import { Input, validateEmail } from '../components/ui/Input';
import { UserRole } from '../types';

export const Login: React.FC = () => {
  const { login, isLoading, isAuthenticated, user } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('admin@autocare.com');
  const [password, setPassword] = useState('Vehicle@123');
  const [role, setRole] = useState<UserRole>('Admin');
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isAuthenticated && user) {
      if (user.role === 'Admin') {
        navigate('/admin/dashboard', { replace: true });
      } else {
        navigate('/customer/dashboard', { replace: true });
      }
    }
  }, [isAuthenticated, user, navigate]);

  const handleRoleSelect = (selectedRole: UserRole) => {
    setRole(selectedRole);
    if (selectedRole === 'Admin') {
      setEmail('admin@autocare.com');
      setPassword('Vehicle@123');
    } else {
      setEmail('customer@autocare.com');
      setPassword('Service#2026');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!email) {
      setError('Invalid email address.');
      return;
    }

    if (!validateEmail(email)) {
      setError('Invalid email address.');
      return;
    }

    if (!password) {
      setError('Incorrect password.');
      return;
    }

    try {
      await login(email, password, role, rememberMe);
      if (role === 'Admin') {
        navigate('/admin/dashboard');
      } else {
        navigate('/customer/dashboard');
      }
    } catch (err: any) {
      setError(err?.message || 'Account not found or incorrect credentials.');
    }
  };

  return (
    <div className="min-h-screen bg-[#F6F6F6] flex flex-col lg:flex-row font-sans text-[#023246]">
      {/* Left Panel: Commercial Visual Showcase */}
      <div className="lg:w-1/2 bg-[#023246] text-white p-8 lg:p-16 flex flex-col justify-between relative overflow-hidden">
        {/* Animated Background Geometric Elements */}
        <motion.div
          animate={{
            scale: [1, 1.15, 1],
            rotate: [0, 90, 0],
          }}
          transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
          className="absolute -top-24 -left-24 w-96 h-96 rounded-full bg-[#287094]/20 blur-3xl pointer-events-none"
        />
        <motion.div
          animate={{
            scale: [1, 1.2, 1],
            rotate: [0, -90, 0],
          }}
          transition={{ duration: 18, repeat: Infinity, ease: 'linear' }}
          className="absolute -bottom-32 -right-32 w-[500px] h-[500px] rounded-full bg-[#287094]/30 blur-3xl pointer-events-none"
        />

        {/* Top Brand Logo */}
        <div className="relative z-10 flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-[#287094] flex items-center justify-center text-white shadow-md">
            <Car className="w-6 h-6 text-white" />
          </div>
          <div>
            <span className="text-xl font-bold tracking-tight text-white">AutoCare<span className="text-[#287094]">.pro</span></span>
            <span className="block text-[10px] uppercase font-bold tracking-widest text-[#D4D4CE]">Enterprise Platform</span>
          </div>
        </div>

        {/* Middle Visual & Messaging */}
        <div className="relative z-10 my-12 max-w-xl space-y-8">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="space-y-4"
          >
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/15 text-xs font-semibold text-[#D4D4CE] backdrop-blur-md">
              <Sparkles className="w-3.5 h-3.5 text-[#287094]" />
              <span>Next-Gen Service Center CRM</span>
            </div>
            <h1 className="text-4xl lg:text-5xl font-extrabold text-white tracking-tight leading-tight">
              Precision fleet & workshop management.
            </h1>
            <p className="text-base text-[#D4D4CE] font-medium leading-relaxed">
              Real-time service tracking, automated work orders, inventory synchronization, and direct customer billing in one unified SaaS suite.
            </p>
          </motion.div>

          {/* SVG Commercial Illustration */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="p-6 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-md space-y-4"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-3 h-3 rounded-full bg-[#287094]" />
                <span className="text-xs font-bold text-white uppercase tracking-wider">Live System Metrics</span>
              </div>
              <span className="text-xs text-[#D4D4CE] font-mono">99.98% Uptime</span>
            </div>
            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                <p className="text-2xl font-bold text-white">2,840+</p>
                <p className="text-[11px] text-[#D4D4CE]">Work Orders</p>
              </div>
              <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                <p className="text-2xl font-bold text-white">₹148.5K</p>
                <p className="text-[11px] text-[#D4D4CE]">Monthly Revenue</p>
              </div>
              <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                <p className="text-2xl font-bold text-white">18 min</p>
                <p className="text-[11px] text-[#D4D4CE]">Avg Turnaround</p>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Bottom Trust Footer */}
        <div className="relative z-10 pt-6 border-t border-white/10 flex items-center justify-between text-xs text-[#D4D4CE]">
          <span className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#287094]" /> SOC2 Type II Certified
          </span>
          <span>© 2026 AutoCare Inc.</span>
        </div>
      </div>

      {/* Right Panel: Login Card Form */}
      <div className="lg:w-1/2 p-6 sm:p-12 lg:p-20 flex flex-col justify-center items-center bg-[#F6F6F6]">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="w-full max-w-md bg-white p-8 sm:p-10 rounded-3xl border border-[#D4D4CE] shadow-sm space-y-6"
        >
          <div>
            <h2 className="text-3xl font-extrabold text-[#023246] tracking-tight">
              Sign in to AutoCare
            </h2>
            <p className="text-sm text-[#287094] mt-1.5 font-medium">
              Choose your role and authenticate to access your portal.
            </p>
          </div>

          {/* Role Selection Option */}
          <div className="space-y-2">
            <label className="block text-xs font-bold uppercase tracking-wider text-[#023246]">
              Select Role <span className="text-red-600">*</span>
            </label>
            <div className="grid grid-cols-2 gap-3">
              <label
                onClick={() => handleRoleSelect('Admin')}
                className={`flex items-center gap-2.5 p-3 rounded-2xl border-2 transition-all cursor-pointer ${
                  role === 'Admin'
                    ? 'border-[#287094] bg-[#F6F6F6] text-[#023246]'
                    : 'border-[#D4D4CE] bg-white text-[#287094]/70 hover:border-[#287094]/50'
                }`}
              >
                <input
                  type="radio"
                  name="userRole"
                  value="Admin"
                  checked={role === 'Admin'}
                  onChange={() => handleRoleSelect('Admin')}
                  className="text-[#287094] focus:ring-[#287094]"
                />
                <span className="text-xs font-extrabold">○ Admin</span>
              </label>

              <label
                onClick={() => handleRoleSelect('Customer')}
                className={`flex items-center gap-2.5 p-3 rounded-2xl border-2 transition-all cursor-pointer ${
                  role === 'Customer'
                    ? 'border-[#287094] bg-[#F6F6F6] text-[#023246]'
                    : 'border-[#D4D4CE] bg-white text-[#287094]/70 hover:border-[#287094]/50'
                }`}
              >
                <input
                  type="radio"
                  name="userRole"
                  value="Customer"
                  checked={role === 'Customer'}
                  onChange={() => handleRoleSelect('Customer')}
                  className="text-[#287094] focus:ring-[#287094]"
                />
                <span className="text-xs font-extrabold">○ Customer</span>
              </label>
            </div>
          </div>

          {error && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs font-bold text-red-700"
            >
              {error}
            </motion.div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Email Address"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="e.g. abc@gmail.com"
              required
            />

            <Input
              label="Password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              required
            />

            <div className="flex items-center justify-between text-xs font-medium">
              <label className="flex items-center gap-2 cursor-pointer text-[#023246] font-semibold">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="rounded-md border-[#D4D4CE] text-[#287094] focus:ring-[#287094]"
                />
                <span>Remember Me</span>
              </label>

              <Link
                to="/forgot-password"
                className="font-bold text-[#287094] hover:text-[#023246] underline transition-colors"
              >
                Forgot Password?
              </Link>
            </div>

            <Button
              type="submit"
              variant="primary"
              size="lg"
              fullWidth
              isLoading={isLoading}
              icon={ArrowRight}
              iconPosition="right"
              className="mt-2"
            >
              {isLoading ? 'Authenticating...' : `Login as ${role}`}
            </Button>
          </form>

          <div className="pt-6 border-t border-[#D4D4CE] text-center">
            <p className="text-xs text-[#287094] font-medium">
              Don't have an account?{' '}
              <Link
                to="/register"
                className="font-bold text-[#023246] hover:text-[#287094] underline"
              >
                Register
              </Link>
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  );
};


