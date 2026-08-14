import React from 'react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: 'default' | 'primary' | 'secondary' | 'success' | 'warning' | 'danger' | 'info' | 'outline';
  size?: 'sm' | 'md';
}

export const Badge: React.FC<BadgeProps> = ({
  children,
  variant = 'default',
  size = 'md',
  className,
  ...props
}) => {
  const baseStyles = 'inline-flex items-center font-semibold rounded-full whitespace-nowrap tracking-wide select-none';

  const variants = {
    default:
      'bg-[#F6F6F6] text-[#023246] border border-[#D4D4CE]',
    primary:
      'bg-[#287094]/10 text-[#287094] border border-[#287094]/30',
    secondary:
      'bg-[#023246]/10 text-[#023246] border border-[#023246]/20',
    success:
      'bg-[#023246]/15 text-[#023246] border border-[#023246]/30',
    warning:
      'bg-[#287094]/15 text-[#287094] border border-[#287094]/40',
    danger:
      'bg-red-50 text-red-700 border border-red-200',
    info:
      'bg-[#287094]/10 text-[#287094] border border-[#287094]/20',
    outline:
      'border border-[#D4D4CE] text-[#023246] bg-white',
  };

  const sizes = {
    sm: 'text-[11px] px-2.5 py-0.5',
    md: 'text-xs px-3 py-1',
  };

  return (
    <span
      className={twMerge(clsx(baseStyles, variants[variant], sizes[size], className))}
      {...props}
    >
      {children}
    </span>
  );
};

