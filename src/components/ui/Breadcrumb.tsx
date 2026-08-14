import React from 'react';
import { ChevronRight, Home } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';

export const Breadcrumb: React.FC = () => {
  const location = useLocation();
  const pathnames = location.pathname.split('/').filter((x) => x);

  const formatSegment = (segment: string) => {
    return segment
      .replace(/-/g, ' ')
      .replace(/\b\w/g, (char) => char.toUpperCase());
  };

  return (
    <nav className="flex items-center text-xs font-semibold text-[#287094] gap-1.5 select-none">
      <Link
        to="/dashboard"
        className="flex items-center gap-1.5 text-[#287094] hover:text-[#023246] transition-colors"
      >
        <Home className="w-3.5 h-3.5 text-[#023246]" />
        <span>Home</span>
      </Link>
      {pathnames.length > 0 && (
        <ChevronRight className="w-3.5 h-3.5 text-[#287094]/50 shrink-0" />
      )}
      {pathnames.map((value, index) => {
        const to = `/${pathnames.slice(0, index + 1).join('/')}`;
        const isLast = index === pathnames.length - 1;

        return (
          <React.Fragment key={to}>
            {isLast ? (
              <span className="font-bold text-[#023246]">
                {formatSegment(value)}
              </span>
            ) : (
              <>
                <Link
                  to={to}
                  className="text-[#287094] hover:text-[#023246] transition-colors"
                >
                  {formatSegment(value)}
                </Link>
                <ChevronRight className="w-3.5 h-3.5 text-[#287094]/50 shrink-0" />
              </>
            )}
          </React.Fragment>
        );
      })}
    </nav>
  );
};

