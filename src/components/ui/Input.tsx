import React, { useState } from 'react';
import { Eye, EyeOff, Check, X, AlertCircle } from 'lucide-react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { motion, AnimatePresence } from 'framer-motion';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  success?: boolean;
  helperText?: string;
  showPasswordRequirements?: boolean;
}

export const validateEmail = (email: string): boolean => {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
};

export const Input: React.FC<InputProps> = ({
  label,
  error,
  success,
  helperText,
  type = 'text',
  value,
  onChange,
  showPasswordRequirements = false,
  className,
  id,
  required,
  ...props
}) => {
  const [showPassword, setShowPassword] = useState(false);
  const inputId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined);

  const isPasswordType = type === 'password';
  const isEmailType = type === 'email';
  const currentType = isPasswordType ? (showPassword ? 'text' : 'password') : type;

  const val = String(value || '');

  // Strict Email format check
  const isEmailValid = isEmailType && val.length > 0 && validateEmail(val);
  const isEmailInvalid = isEmailType && val.length > 0 && !validateEmail(val);

  // Live Password requirements calculation conforming to strict prompt rules:
  // ✓ Minimum 8 characters
  // ✓ One uppercase letter
  // ✓ One lowercase letter
  // ✓ One number
  // ✓ One special character
  const reqs = [
    { label: 'Minimum 8 characters', met: val.length >= 8 },
    { label: 'One uppercase letter', met: /[A-Z]/.test(val) },
    { label: 'One lowercase letter', met: /[a-z]/.test(val) },
    { label: 'One number', met: /[0-9]/.test(val) },
    { label: 'One special character (!@#$%^&*)', met: /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(val) },
  ];

  const metCount = reqs.filter((r) => r.met).length;

  // 5-Tier Password Strength Meter: Very Weak, Weak, Medium, Strong, Very Strong
  let strengthLabel = 'Very Weak';
  let strengthColor = 'bg-red-500';
  let strengthPercent = 20;

  if (metCount === 5) {
    strengthLabel = 'Very Strong';
    strengthColor = 'bg-emerald-600';
    strengthPercent = 100;
  } else if (metCount === 4) {
    strengthLabel = 'Strong';
    strengthColor = 'bg-[#287094]';
    strengthPercent = 80;
  } else if (metCount === 3) {
    strengthLabel = 'Medium';
    strengthColor = 'bg-amber-500';
    strengthPercent = 60;
  } else if (metCount === 2) {
    strengthLabel = 'Weak';
    strengthColor = 'bg-orange-500';
    strengthPercent = 40;
  } else {
    strengthLabel = 'Very Weak';
    strengthColor = 'bg-red-500';
    strengthPercent = 20;
  }

  const effectiveError = error || (isEmailInvalid ? 'Invalid email address.' : undefined);
  const effectiveSuccess = success || isEmailValid;

  return (
    <div className="w-full space-y-1.5 font-sans">
      {label && (
        <label htmlFor={inputId} className="block text-xs font-bold uppercase tracking-wider text-[#023246]">
          {label} {required && <span className="text-red-600">*</span>}
        </label>
      )}

      <div className="relative flex items-center">
        <input
          id={inputId}
          type={currentType}
          value={value}
          onChange={onChange}
          className={twMerge(
            clsx(
              'w-full px-4 py-2.5 text-sm bg-white border border-[#D4D4CE] rounded-xl text-[#023246] placeholder-[#287094]/50 outline-none transition-all duration-180 shadow-2xs font-medium',
              effectiveError
                ? 'border-red-600 focus:ring-2 focus:ring-red-600/20'
                : effectiveSuccess
                ? 'border-emerald-600 focus:ring-2 focus:ring-emerald-600/20'
                : 'focus:border-[#287094] focus:ring-2 focus:ring-[#287094]/20',
              (isPasswordType || isEmailType) && 'pr-11',
              className
            )
          )}
          {...props}
        />

        {isPasswordType && (
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-3.5 text-[#023246]/60 hover:text-[#023246] transition-colors cursor-pointer"
            title={showPassword ? 'Hide password' : 'Show password'}
          >
            {showPassword ? <EyeOff className="w-4.5 h-4.5" /> : <Eye className="w-4.5 h-4.5" />}
          </button>
        )}

        {isEmailType && !isPasswordType && (
          <div className="absolute right-3.5 pointer-events-none">
            {isEmailValid && <Check className="w-4.5 h-4.5 text-emerald-600 font-bold" />}
            {isEmailInvalid && <AlertCircle className="w-4.5 h-4.5 text-red-600" />}
          </div>
        )}
      </div>

      <AnimatePresence>
        {effectiveError && (
          <motion.div
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.18 }}
            className="flex items-center gap-1.5 text-xs font-semibold text-red-600 mt-1"
          >
            <AlertCircle className="w-3.5 h-3.5 shrink-0" />
            <span>{effectiveError}</span>
          </motion.div>
        )}

        {effectiveSuccess && !effectiveError && isEmailType && (
          <motion.div
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.18 }}
            className="flex items-center gap-1.5 text-xs font-semibold text-emerald-600 mt-1"
          >
            <Check className="w-3.5 h-3.5 shrink-0 font-bold" />
            <span>Valid email format</span>
          </motion.div>
        )}
      </AnimatePresence>

      {helperText && !effectiveError && !effectiveSuccess && (
        <p className="text-xs text-[#287094] mt-1">{helperText}</p>
      )}

      {/* Live Password Checklist & Strength Meter */}
      {isPasswordType && showPasswordRequirements && val.length > 0 && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          transition={{ duration: 0.18 }}
          className="mt-2.5 p-3.5 rounded-2xl bg-[#F6F6F6] border border-[#D4D4CE] space-y-2.5"
        >
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold text-[#023246]">Password Strength</span>
            <span className="font-bold text-[#023246]">{strengthLabel}</span>
          </div>

          <div className="w-full h-2 bg-[#D4D4CE] rounded-full overflow-hidden flex">
            <div
              className={`h-full transition-all duration-300 rounded-full ${strengthColor}`}
              style={{ width: `${strengthPercent}%` }}
            />
          </div>

          <div className="pt-1 space-y-1">
            {reqs.map((r, idx) => (
              <div key={idx} className="flex items-center gap-2 text-[11px]">
                {r.met ? (
                  <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0 font-extrabold" />
                ) : (
                  <X className="w-3.5 h-3.5 text-[#287094]/40 shrink-0" />
                )}
                <span className={r.met ? 'text-[#023246] font-bold' : 'text-[#287094]/70 font-medium'}>
                  {r.label}
                </span>
              </div>
            ))}
          </div>
        </motion.div>
      )}
    </div>
  );
};


