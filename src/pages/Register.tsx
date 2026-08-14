import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Car, UserPlus, ShieldCheck, CheckCircle2, Lock } from 'lucide-react';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { Button } from '../components/ui/Button';
import { Input, validateEmail } from '../components/ui/Input';
import { UserRole } from '../types';

export const Register: React.FC = () => {
  const { register, isLoading } = useAuth();
  const navigate = useNavigate();

  // Form Fields
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [role, setRole] = useState<UserRole>('Customer');
  const [adminKey, setAdminKey] = useState('');

  // Security Fields
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Live password validation criteria checks
  const isLengthValid = password.length >= 8;
  const hasUpper = /[A-Z]/.test(password);
  const hasLower = /[a-z]/.test(password);
  const hasNumber = /[0-9]/.test(password);
  const hasSpecial = /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password);
  const isPasswordStrong = isLengthValid && hasUpper && hasLower && hasNumber && hasSpecial;

  // Confirm password check
  const passwordsMatch = password.length > 0 && confirmPassword.length > 0 && password === confirmPassword;
  const showPasswordMismatch = confirmPassword.length > 0 && password !== confirmPassword;

  // Form submit capability
  const isEmailValid = validateEmail(email);
  const isFormValid =
    name.trim().length > 0 &&
    isEmailValid &&
    isPasswordStrong &&
    passwordsMatch &&
    termsAccepted;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!name.trim()) {
      setError('Please enter your full name.');
      return;
    }

    if (!validateEmail(email)) {
      setError('Invalid email address format.');
      return;
    }

    if (!isPasswordStrong) {
      setError('Password does not meet all security requirements.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    if (!termsAccepted) {
      setError('You must accept the Terms & Conditions to register.');
      return;
    }

    try {
      await register({ name, email, password, role, phone });
      if (role === 'Admin') {
        navigate('/admin/dashboard');
      } else {
        navigate('/customer/dashboard');
      }
    } catch (err: any) {
      setError(err?.message || 'An account with this email address already exists.');
    }
  };

  return (
    <div className="min-h-screen bg-[#F6F6F6] flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8 font-sans text-[#023246]">
      <div className="sm:mx-auto sm:w-full sm:max-w-xl text-center space-y-3">
        <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-[#287094] text-white shadow-md mb-2">
          <Car className="w-6 h-6 text-white" />
        </div>
        <h2 className="text-3xl font-extrabold tracking-tight text-[#023246]">
          Register for AutoCare
        </h2>
        <p className="text-xs font-semibold text-[#287094] max-w-md mx-auto">
          Create your account for instant service center access and vehicle tracking.
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-xl">
        <div className="bg-white py-8 px-6 sm:px-10 border border-[#D4D4CE] shadow-sm rounded-3xl space-y-6">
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
            {/* Role Selection */}
            <div className="space-y-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-[#023246]">
                Role Selection <span className="text-red-600">*</span>
              </label>
              <div className="grid grid-cols-2 gap-3">
                <label
                  onClick={() => setRole('Customer')}
                  className={`flex items-center gap-2.5 p-3 rounded-2xl border-2 transition-all cursor-pointer ${
                    role === 'Customer'
                      ? 'border-[#287094] bg-[#F6F6F6] text-[#023246]'
                      : 'border-[#D4D4CE] bg-white text-[#287094]/70 hover:border-[#287094]/50'
                  }`}
                >
                  <input
                    type="radio"
                    name="registerRole"
                    value="Customer"
                    checked={role === 'Customer'}
                    onChange={() => setRole('Customer')}
                    className="text-[#287094] focus:ring-[#287094]"
                  />
                  <span className="text-xs font-extrabold">○ Customer</span>
                </label>

                <label
                  onClick={() => setRole('Admin')}
                  className={`flex items-center gap-2.5 p-3 rounded-2xl border-2 transition-all cursor-pointer ${
                    role === 'Admin'
                      ? 'border-[#287094] bg-[#F6F6F6] text-[#023246]'
                      : 'border-[#D4D4CE] bg-white text-[#287094]/70 hover:border-[#287094]/50'
                  }`}
                >
                  <input
                    type="radio"
                    name="registerRole"
                    value="Admin"
                    checked={role === 'Admin'}
                    onChange={() => setRole('Admin')}
                    className="text-[#287094] focus:ring-[#287094]"
                  />
                  <span className="text-xs font-extrabold">○ Admin</span>
                </label>
              </div>
            </div>

            <Input
              label="Full Name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. John Doe"
              required
            />

            <Input
              label="Email Address"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="e.g. john123@yahoo.com"
              required
            />

            <Input
              label="Phone Number"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+1 (555) 012-3456"
            />

            <Input
              label="Password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Create strong password"
              showPasswordRequirements
              required
            />

            <div className="space-y-1">
              <Input
                label="Confirm Password"
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter password"
                error={showPasswordMismatch ? 'Passwords do not match.' : undefined}
                success={passwordsMatch}
                required
              />
            </div>

            <div className="pt-2">
              <label className="flex items-start gap-2.5 cursor-pointer text-xs text-[#023246] font-medium leading-relaxed">
                <input
                  type="checkbox"
                  checked={termsAccepted}
                  onChange={(e) => setTermsAccepted(e.target.checked)}
                  className="mt-0.5 rounded-md border-[#D4D4CE] text-[#287094] focus:ring-[#287094]"
                />
                <span>
                  I agree to the <span className="font-bold underline">Terms & Conditions</span> and Privacy Policy of AutoCare.
                </span>
              </label>
            </div>

            <Button
              type="submit"
              variant="primary"
              size="lg"
              fullWidth
              disabled={!isFormValid || isLoading}
              isLoading={isLoading}
              icon={UserPlus}
              className="mt-4"
            >
              {isLoading ? 'Creating Account...' : 'Register'}
            </Button>
          </form>

          <div className="pt-6 border-t border-[#D4D4CE] text-center">
            <p className="text-xs text-[#287094] font-medium">
              Already have an account?{' '}
              <Link
                to="/login"
                className="font-bold text-[#023246] hover:text-[#287094] underline"
              >
                Login
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};


