import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldAlert, ArrowLeft } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { useAuth } from '../context/AuthContext';

export const Unauthorized: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center text-center p-6">
      <div className="w-16 h-16 rounded-3xl bg-red-100 dark:bg-red-950/60 text-red-600 flex items-center justify-center mb-4 shadow-lg shadow-red-500/10">
        <ShieldAlert className="w-8 h-8" />
      </div>

      <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
        Access Restricted (403 Forbidden)
      </h1>
      <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md mt-2 leading-relaxed">
        Your current active role <span className="font-bold text-slate-800 dark:text-slate-200">({user?.role})</span> does not have authorization permissions to view this section.
      </p>

      <div className="mt-6 flex items-center gap-3">
        <Button variant="outline" icon={ArrowLeft} onClick={() => navigate('/dashboard')}>
          Back to Dashboard
        </Button>
      </div>
    </div>
  );
};
