import React, { useState } from 'react';
import { Search as SearchIcon, Command, X } from 'lucide-react';

export const Search: React.FC<{ onClick?: () => void }> = ({ onClick }) => {
  const [query, setQuery] = useState('');

  return (
    <div className="relative w-full max-w-sm group cursor-pointer" onClick={onClick}>
      <div className="relative flex items-center">
        <SearchIcon className="absolute left-3.5 w-4 h-4 text-[#023246]/50 group-hover:text-[#023246] transition-colors pointer-events-none" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onClick={(e) => {
            if (onClick) {
              e.preventDefault();
              onClick();
            }
          }}
          readOnly={Boolean(onClick)}
          placeholder="Search bookings, VIN, customer (Ctrl + K)..."
          className="w-full pl-10 pr-9 py-2 text-xs bg-[#F6F6F6] hover:bg-[#F6F6F6]/80 focus:bg-white border border-[#D4D4CE] focus:border-[#287094] focus:ring-2 focus:ring-[#287094]/20 rounded-xl text-[#023246] placeholder-[#287094]/60 transition-all duration-180 outline-none shadow-2xs font-medium cursor-pointer"
        />
        {query ? (
          <button
            onClick={() => setQuery('')}
            className="absolute right-3 p-1 rounded-md text-[#023246]/60 hover:text-[#023246] hover:bg-[#D4D4CE]/30 transition-colors"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        ) : (
          <div className="absolute right-3 hidden sm:flex items-center gap-0.5 px-1.5 py-0.5 text-[10px] font-semibold text-[#287094] bg-white rounded-md border border-[#D4D4CE] shadow-2xs">
            <Command className="w-2.5 h-2.5" />
            <span>K</span>
          </div>
        )}
      </div>
    </div>
  );
};

