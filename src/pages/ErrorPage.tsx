import React from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertOctagon, RefreshCw, Home, ShieldAlert } from 'lucide-react';
import { Button } from '../components/ui/Button';

interface ErrorPageProps {
  title?: string;
  message?: string;
  resetError?: () => void;
}

export const ErrorPage: React.FC<ErrorPageProps> = ({
  title = 'System Exception Encountered',
  message = 'An unexpected server or network communication exception occurred. Our security monitors have logged this incident.',
  resetError,
}) => {
  const navigate = useNavigate();

  return (
    <div className="min-h-[75vh] flex items-center justify-center p-4">
      <div className="max-w-md w-full text-center bg-white p-8 rounded-2xl border border-[#D4D4CE] shadow-xl space-y-4">
        <div className="w-16 h-16 rounded-2xl bg-rose-50 border border-rose-200 text-rose-600 flex items-center justify-center mx-auto shadow-2xs">
          <AlertOctagon className="w-8 h-8" />
        </div>

        <h1 className="text-xl font-bold text-[#023246] tracking-tight">{title}</h1>
        <p className="text-xs text-[#287094] leading-relaxed">{message}</p>

        <div className="pt-4 border-t border-[#D4D4CE] flex items-center justify-center gap-3">
          {resetError && (
            <Button
              variant="primary"
              size="sm"
              icon={RefreshCw}
              onClick={resetError}
            >
              Retry Action
            </Button>
          )}
          <Button
            variant="outline"
            size="sm"
            icon={Home}
            onClick={() => navigate('/dashboard')}
          >
            Return to Dashboard
          </Button>
        </div>
      </div>
    </div>
  );
};
