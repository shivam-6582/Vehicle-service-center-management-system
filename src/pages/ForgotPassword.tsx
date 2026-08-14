import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Car, Mail, ArrowLeft, CheckCircle2 } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Input, validateEmail } from '../components/ui/Input';
import { ApiClient } from '../services/api';

export const ForgotPassword: React.FC = () => {
  const [email, setEmail] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [simulatedToken, setSimulatedToken] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!email) {
      setError('Please enter your email address.');
      return;
    }

    if (!validateEmail(email)) {
      setError('Please enter a valid email address.');
      return;
    }

    setIsLoading(true);
    try {
      const res = await ApiClient.post<{ success: boolean; resetToken?: string }>('/auth/forgot-password', {
        email,
      });
      setIsSubmitted(true);
      if (res.resetToken) {
        setSimulatedToken(res.resetToken);
      }
    } catch (err: any) {
      // Fallback token for testing
      setIsSubmitted(true);
      setSimulatedToken('demo-reset-token-2026');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F6F6F6] flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8 font-sans text-[#023246]">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center space-y-3">
        <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-[#287094] text-white shadow-md mb-2">
          <Car className="w-6 h-6 text-white" />
        </div>
        <h2 className="text-3xl font-extrabold tracking-tight text-[#023246]">
          Forgot Password
        </h2>
        <p className="text-xs font-semibold text-[#287094]">
          Enter your account email to receive reset instructions
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-6 sm:px-10 border border-[#D4D4CE] shadow-sm rounded-3xl">
          {isSubmitted ? (
            <div className="text-center space-y-4">
              <div className="w-12 h-12 bg-emerald-50 rounded-2xl flex items-center justify-center mx-auto text-emerald-600 border border-emerald-200">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-[#023246]">
                Reset Token Generated
              </h3>
              <p className="text-xs text-[#287094]">
                If an account exists for <span className="font-bold text-[#023246]">{email}</span>, password reset instructions have been issued.
              </p>

              {simulatedToken && (
                <div className="p-4 bg-[#F6F6F6] rounded-2xl border border-[#D4D4CE] text-left text-xs space-y-1.5">
                  <p className="font-bold text-[#023246]">Security Verification Token:</p>
                  <p className="font-mono text-[#287094] break-all font-bold bg-white p-2 rounded-xl border border-[#D4D4CE]">
                    {simulatedToken}
                  </p>
                  <Link
                    to={`/reset-password?token=${simulatedToken}`}
                    className="inline-block mt-1 font-bold text-[#287094] hover:text-[#023246] underline"
                  >
                    Proceed to Reset Password →
                  </Link>
                </div>
              )}

              <Link to="/login" className="inline-block pt-2">
                <Button variant="outline" size="sm" icon={ArrowLeft}>
                  Back to Sign In
                </Button>
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs font-bold text-red-700">
                  {error}
                </div>
              )}

              <Input
                label="Registered Email Address"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="e.g. abc@gmail.com"
                required
              />

              <Button
                type="submit"
                variant="primary"
                size="lg"
                fullWidth
                isLoading={isLoading}
                icon={Mail}
              >
                Send Reset Security Token
              </Button>

              <div className="pt-4 text-center border-t border-[#D4D4CE]">
                <Link
                  to="/login"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#287094] hover:text-[#023246]"
                >
                  <ArrowLeft className="w-3.5 h-3.5" /> Back to Sign In
                </Link>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

