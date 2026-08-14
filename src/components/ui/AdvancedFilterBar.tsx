import React, { useState } from 'react';
import { Filter, Calendar, Search, RefreshCw, Download, X } from 'lucide-react';
import { Button } from './Button';

export interface FilterState {
  search: string;
  dateRange: 'all' | 'today' | 'week' | 'month' | 'custom';
  startDate?: string;
  endDate?: string;
  status?: string;
  category?: string;
}

interface AdvancedFilterBarProps {
  onFilterChange: (filters: FilterState) => void;
  statusOptions?: { label: string; value: string }[];
  categoryOptions?: { label: string; value: string }[];
  onExportCsv?: () => void;
  placeholder?: string;
}

export const AdvancedFilterBar: React.FC<AdvancedFilterBarProps> = ({
  onFilterChange,
  statusOptions = [],
  categoryOptions = [],
  onExportCsv,
  placeholder = 'Search by keyword, ref #, or name...',
}) => {
  const [filters, setFilters] = useState<FilterState>({
    search: '',
    dateRange: 'all',
    status: '',
    category: '',
  });

  const [showCustomDate, setShowCustomDate] = useState(false);

  const updateFilters = (newFilters: Partial<FilterState>) => {
    const updated = { ...filters, ...newFilters };
    setFilters(updated);
    onFilterChange(updated);
  };

  const handleReset = () => {
    const resetState: FilterState = {
      search: '',
      dateRange: 'all',
      status: '',
      category: '',
      startDate: '',
      endDate: '',
    };
    setFilters(resetState);
    setShowCustomDate(false);
    onFilterChange(resetState);
  };

  return (
    <div className="bg-white p-4 rounded-2xl border border-[#D4D4CE] shadow-2xs space-y-3">
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        {/* Search Field */}
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#287094]" />
          <input
            type="text"
            value={filters.search}
            onChange={(e) => updateFilters({ search: e.target.value })}
            placeholder={placeholder}
            className="w-full pl-10 pr-4 py-2 text-xs bg-[#F6F6F6] border border-[#D4D4CE] focus:border-[#287094] rounded-xl text-[#023246] placeholder-[#287094]/60 outline-none font-medium"
          />
        </div>

        {/* Date Presets */}
        <div className="flex items-center gap-1.5 bg-[#F6F6F6] p-1 rounded-xl border border-[#D4D4CE]">
          <Calendar className="w-3.5 h-3.5 text-[#287094] ml-2" />
          <button
            onClick={() => {
              setShowCustomDate(false);
              updateFilters({ dateRange: 'all' });
            }}
            className={`px-2.5 py-1 text-[11px] font-bold rounded-lg transition-all cursor-pointer ${
              filters.dateRange === 'all' ? 'bg-[#287094] text-white shadow-2xs' : 'text-[#023246] hover:text-[#287094]'
            }`}
          >
            All Time
          </button>
          <button
            onClick={() => {
              setShowCustomDate(false);
              updateFilters({ dateRange: 'today' });
            }}
            className={`px-2.5 py-1 text-[11px] font-bold rounded-lg transition-all cursor-pointer ${
              filters.dateRange === 'today' ? 'bg-[#287094] text-white shadow-2xs' : 'text-[#023246] hover:text-[#287094]'
            }`}
          >
            Today
          </button>
          <button
            onClick={() => {
              setShowCustomDate(false);
              updateFilters({ dateRange: 'week' });
            }}
            className={`px-2.5 py-1 text-[11px] font-bold rounded-lg transition-all cursor-pointer ${
              filters.dateRange === 'week' ? 'bg-[#287094] text-white shadow-2xs' : 'text-[#023246] hover:text-[#287094]'
            }`}
          >
            This Week
          </button>
          <button
            onClick={() => {
              setShowCustomDate(false);
              updateFilters({ dateRange: 'month' });
            }}
            className={`px-2.5 py-1 text-[11px] font-bold rounded-lg transition-all cursor-pointer ${
              filters.dateRange === 'month' ? 'bg-[#287094] text-white shadow-2xs' : 'text-[#023246] hover:text-[#287094]'
            }`}
          >
            This Month
          </button>
          <button
            onClick={() => {
              setShowCustomDate(true);
              updateFilters({ dateRange: 'custom' });
            }}
            className={`px-2.5 py-1 text-[11px] font-bold rounded-lg transition-all cursor-pointer ${
              filters.dateRange === 'custom' ? 'bg-[#287094] text-white shadow-2xs' : 'text-[#023246] hover:text-[#287094]'
            }`}
          >
            Custom Range
          </button>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2">
          {onExportCsv && (
            <Button
              variant="outline"
              size="sm"
              icon={Download}
              onClick={onExportCsv}
            >
              Export CSV
            </Button>
          )}
          <Button
            variant="ghost"
            size="sm"
            icon={RefreshCw}
            onClick={handleReset}
          >
            Reset
          </Button>
        </div>
      </div>

      {/* Select Filters & Custom Dates */}
      {(statusOptions.length > 0 || categoryOptions.length > 0 || showCustomDate) && (
        <div className="pt-2 border-t border-[#D4D4CE]/60 flex flex-wrap items-center gap-3">
          {statusOptions.length > 0 && (
            <select
              value={filters.status}
              onChange={(e) => updateFilters({ status: e.target.value })}
              className="px-3 py-1.5 text-xs bg-[#F6F6F6] border border-[#D4D4CE] rounded-xl text-[#023246] font-semibold focus:outline-none focus:border-[#287094]"
            >
              <option value="">Filter by Status (All)</option>
              {statusOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          )}

          {categoryOptions.length > 0 && (
            <select
              value={filters.category}
              onChange={(e) => updateFilters({ category: e.target.value })}
              className="px-3 py-1.5 text-xs bg-[#F6F6F6] border border-[#D4D4CE] rounded-xl text-[#023246] font-semibold focus:outline-none focus:border-[#287094]"
            >
              <option value="">Filter by Category (All)</option>
              {categoryOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          )}

          {showCustomDate && (
            <div className="flex items-center gap-2 text-xs">
              <input
                type="date"
                value={filters.startDate || ''}
                onChange={(e) => updateFilters({ startDate: e.target.value })}
                className="px-2.5 py-1 text-xs bg-[#F6F6F6] border border-[#D4D4CE] rounded-xl text-[#023246]"
              />
              <span className="text-[#287094]">to</span>
              <input
                type="date"
                value={filters.endDate || ''}
                onChange={(e) => updateFilters({ endDate: e.target.value })}
                className="px-2.5 py-1 text-xs bg-[#F6F6F6] border border-[#D4D4CE] rounded-xl text-[#023246]"
              />
            </div>
          )}
        </div>
      )}
    </div>
  );
};
