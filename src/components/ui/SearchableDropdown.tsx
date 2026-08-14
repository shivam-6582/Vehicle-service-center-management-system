import React, { useState, useRef, useEffect, useMemo } from 'react';
import { Search, ChevronDown, Check, X, Calendar, User, Car, Tag } from 'lucide-react';

export interface SearchableOption {
  id: string;
  title: string; // e.g. "BK-9011"
  subtitle?: string; // e.g. "David Miller"
  plate?: string; // e.g. "MH12AB1234"
  vehicleName?: string; // e.g. "Tesla Model 3"
  status?: string; // e.g. "Ready For Billing"
  date?: string; // e.g. "27 Jul 2026"
  phone?: string;
  rawText: string; // string used for matching
}

interface SearchableDropdownProps {
  options: SearchableOption[];
  value: string; // selected ID
  onChange: (selectedId: string) => void;
  placeholder?: string;
  loading?: boolean;
  emptyMessage?: string;
  className?: string;
}

export const SearchableDropdown: React.FC<SearchableDropdownProps> = ({
  options,
  value,
  onChange,
  placeholder = 'Search & select booking...',
  loading = false,
  emptyMessage = 'No matching records found.',
  className = '',
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [highlightedIndex, setHighlightedIndex] = useState(0);

  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const selectedOption = useMemo(() => {
    return options.find((opt) => opt.id === value);
  }, [options, value]);

  const filteredOptions = useMemo(() => {
    if (!searchQuery.trim()) return options;
    const q = searchQuery.toLowerCase().trim();
    return options.filter((opt) => opt.rawText.toLowerCase().includes(q));
  }, [options, searchQuery]);

  // Close when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Focus search input when opened
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => {
        inputRef.current?.focus();
      }, 50);
      setHighlightedIndex(0);
    } else {
      setSearchQuery('');
    }
  }, [isOpen]);

  // Handle keyboard navigation
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!isOpen) {
      if (e.key === 'Enter' || e.key === 'ArrowDown' || e.key === ' ') {
        e.preventDefault();
        setIsOpen(true);
      }
      return;
    }

    if (e.key === 'Escape') {
      e.preventDefault();
      setIsOpen(false);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHighlightedIndex((prev) => (prev + 1) % Math.max(1, filteredOptions.length));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlightedIndex((prev) => (prev - 1 + filteredOptions.length) % Math.max(1, filteredOptions.length));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (filteredOptions[highlightedIndex]) {
        onChange(filteredOptions[highlightedIndex].id);
        setIsOpen(false);
      }
    }
  };

  return (
    <div ref={containerRef} className={`relative w-full ${className}`} onKeyDown={handleKeyDown}>
      {/* Control Display Button */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full text-left bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-blue-500 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-slate-100 flex items-center justify-between shadow-xs transition-all focus:outline-none focus:ring-2 focus:ring-blue-600"
      >
        {selectedOption ? (
          <div className="flex items-center gap-2 overflow-hidden pr-2">
            <span className="font-bold text-blue-600 dark:text-blue-400 font-mono shrink-0">
              {selectedOption.title}
            </span>
            <span className="text-slate-300 dark:text-slate-700">|</span>
            <span className="font-semibold text-slate-900 dark:text-slate-100 truncate">
              {selectedOption.subtitle}
            </span>
            {selectedOption.plate && (
              <>
                <span className="text-slate-300 dark:text-slate-700">|</span>
                <span className="font-mono text-slate-600 dark:text-slate-400 font-bold uppercase shrink-0">
                  {selectedOption.plate}
                </span>
              </>
            )}
            {selectedOption.vehicleName && (
              <>
                <span className="text-slate-300 dark:text-slate-700 hidden sm:inline">|</span>
                <span className="text-slate-500 dark:text-slate-400 hidden sm:inline truncate">
                  {selectedOption.vehicleName}
                </span>
              </>
            )}
          </div>
        ) : (
          <span className="text-slate-400 font-medium">{placeholder}</span>
        )}

        <div className="flex items-center gap-1.5 shrink-0 ml-2">
          {value && (
            <div
              role="button"
              tabIndex={0}
              onClick={(e) => {
                e.stopPropagation();
                onChange('');
              }}
              className="p-1 text-slate-400 hover:text-red-500 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800"
              title="Clear selection"
            >
              <X className="w-3.5 h-3.5" />
            </div>
          )}
          <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform ${isOpen ? 'rotate-180 text-blue-600' : ''}`} />
        </div>
      </button>

      {/* Popover Dropdown Panel */}
      {isOpen && (
        <div className="absolute z-50 top-full left-0 right-0 mt-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
          {/* Search Bar Input */}
          <div className="p-2.5 border-b border-slate-100 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/80 flex items-center gap-2">
            <Search className="w-4 h-4 text-slate-400 shrink-0 ml-1" />
            <input
              ref={inputRef}
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setHighlightedIndex(0);
              }}
              placeholder="Type to search ID, Name, Plate, Phone, Vehicle..."
              className="w-full bg-transparent border-none text-xs text-slate-900 dark:text-slate-100 focus:outline-none placeholder:text-slate-400"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* List Options */}
          <div ref={listRef} className="max-h-64 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800/60 p-1">
            {loading ? (
              <div className="p-4 text-center text-xs text-slate-400">Loading bookings from database...</div>
            ) : filteredOptions.length === 0 ? (
              <div className="p-4 text-center text-xs text-slate-400">{emptyMessage}</div>
            ) : (
              filteredOptions.map((opt, idx) => {
                const isSelected = opt.id === value;
                const isHighlighted = idx === highlightedIndex;

                return (
                  <div
                    key={opt.id}
                    onClick={() => {
                      onChange(opt.id);
                      setIsOpen(false);
                    }}
                    onMouseEnter={() => setHighlightedIndex(idx)}
                    className={`p-2.5 rounded-xl cursor-pointer text-xs transition-colors flex items-center justify-between ${
                      isSelected
                        ? 'bg-blue-600 text-white font-medium'
                        : isHighlighted
                        ? 'bg-blue-50 dark:bg-blue-950/40 text-slate-900 dark:text-slate-100'
                        : 'text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                    }`}
                  >
                    <div className="flex flex-col gap-1 overflow-hidden pr-2">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span
                          className={`font-mono font-bold px-2 py-0.5 rounded-md ${
                            isSelected
                              ? 'bg-white/20 text-white'
                              : 'bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300'
                          }`}
                        >
                          {opt.title}
                        </span>
                        <span className="font-bold flex items-center gap-1">
                          <User className="w-3 h-3 opacity-70" />
                          {opt.subtitle}
                        </span>
                        {opt.plate && (
                          <span
                            className={`font-mono uppercase font-bold text-[11px] px-1.5 py-0.5 rounded border ${
                              isSelected
                                ? 'bg-white/10 border-white/20 text-white'
                                : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                            }`}
                          >
                            {opt.plate}
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-3 text-[11px] opacity-80 flex-wrap">
                        {opt.vehicleName && (
                          <span className="flex items-center gap-1">
                            <Car className="w-3 h-3" />
                            {opt.vehicleName}
                          </span>
                        )}
                        {opt.status && (
                          <span
                            className={`px-1.5 py-0.2 rounded font-semibold text-[10px] ${
                              isSelected
                                ? 'bg-white/20 text-white'
                                : 'bg-emerald-100 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400'
                            }`}
                          >
                            {opt.status}
                          </span>
                        )}
                        {opt.date && (
                          <span className="flex items-center gap-1">
                            <Calendar className="w-3 h-3" />
                            {opt.date}
                          </span>
                        )}
                        {opt.phone && <span>Ph: {opt.phone}</span>}
                      </div>
                    </div>

                    {isSelected && <Check className="w-4 h-4 shrink-0 text-white" />}
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
};
