import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  User,
  Car,
  Calendar,
  FileText,
  Package,
  CreditCard,
  Settings,
  X,
  ArrowRight,
  Clock,
  Sparkles,
} from 'lucide-react';
import { ApiClient } from '../../services/api';

interface CommandItem {
  id: string;
  title: string;
  subtitle: string;
  category: 'Customers' | 'Vehicles' | 'Bookings' | 'Invoices' | 'Inventory' | 'Payments' | 'Quick Actions';
  path: string;
  icon: any;
}

export const CommandPalette: React.FC<{ isOpen: boolean; onClose: () => void }> = ({
  isOpen,
  onClose,
}) => {
  const navigate = useNavigate();
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [recentSearches, setRecentSearches] = useState<string[]>(() => {
    try {
      return JSON.parse(localStorage.getItem('autocare_recent_searches') || '[]');
    } catch {
      return ['Tesla Model S', 'Invoice #INV-2024-082', 'Alex Mercer'];
    }
  });

  const [searchItems, setSearchItems] = useState<CommandItem[]>([
    { id: 'qa-1', title: 'Schedule New Service Appointment', subtitle: 'Book a vehicle drop-off slot', category: 'Quick Actions', path: '/appointments', icon: Calendar },
    { id: 'qa-2', title: 'Generate Customer Tax Invoice', subtitle: 'Create itemized billing statement', category: 'Quick Actions', path: '/billing', icon: FileText },
    { id: 'qa-3', title: 'Add New Inventory Stock Part', subtitle: 'Register spare parts or lubricant', category: 'Quick Actions', path: '/inventory', icon: Package },
    { id: 'qa-4', title: 'Register New Vehicle', subtitle: 'Add vehicle details and VIN', category: 'Quick Actions', path: '/vehicles', icon: Car },
    { id: 'qa-5', title: 'Workshop Configuration', subtitle: 'GST, labor rates, invoice settings', category: 'Quick Actions', path: '/settings', icon: Settings },
  ]);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [isOpen]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        isOpen ? onClose() : null;
      }
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  // Dynamic fetch search results
  useEffect(() => {
    if (!query.trim()) return;

    const fetchSearchResults = async () => {
      try {
        const [custRes, vehRes, bookRes, invRes]: any[] = await Promise.all([
          ApiClient.get('/customers').catch(() => ({ customers: [] })),
          ApiClient.get('/vehicles').catch(() => ({ vehicles: [] })),
          ApiClient.get('/bookings').catch(() => ({ bookings: [] })),
          ApiClient.get('/inventory').catch(() => ({ inventory: [] })),
        ]);

        const results: CommandItem[] = [];

        // Filter Customers
        (custRes.customers || []).forEach((c: any) => {
          if (c.name.toLowerCase().includes(query.toLowerCase()) || c.phone?.includes(query)) {
            results.push({
              id: `cust-${c._id}`,
              title: c.name,
              subtitle: `Customer | ${c.phone || c.email}`,
              category: 'Customers',
              path: `/customers`,
              icon: User,
            });
          }
        });

        // Filter Vehicles
        (vehRes.vehicles || []).forEach((v: any) => {
          if (v.make.toLowerCase().includes(query.toLowerCase()) || v.model.toLowerCase().includes(query.toLowerCase()) || v.licensePlate?.toLowerCase().includes(query.toLowerCase())) {
            results.push({
              id: `veh-${v._id}`,
              title: `${v.year} ${v.make} ${v.model}`,
              subtitle: `Plate: ${v.licensePlate} | Owner: ${v.ownerName || 'Client'}`,
              category: 'Vehicles',
              path: `/vehicles`,
              icon: Car,
            });
          }
        });

        // Filter Bookings
        (bookRes.bookings || []).forEach((b: any) => {
          if (b.bookingId?.toLowerCase().includes(query.toLowerCase()) || b.customerName?.toLowerCase().includes(query.toLowerCase())) {
            results.push({
              id: `book-${b._id}`,
              title: `Booking ${b.bookingId} - ${b.serviceType}`,
              subtitle: `Status: ${b.status} | Date: ${b.scheduledDate}`,
              category: 'Bookings',
              path: `/appointments`,
              icon: Calendar,
            });
          }
        });

        // Filter Inventory
        (invRes.inventory || []).forEach((i: any) => {
          if (i.partName?.toLowerCase().includes(query.toLowerCase()) || i.sku?.toLowerCase().includes(query.toLowerCase())) {
            results.push({
              id: `inv-${i._id}`,
              title: i.partName,
              subtitle: `SKU: ${i.sku} | Stock: ${i.quantity} ${i.unit}`,
              category: 'Inventory',
              path: `/inventory`,
              icon: Package,
            });
          }
        });

        if (results.length > 0) {
          setSearchItems(results);
        }
      } catch (err) {
        console.error('Search fetch error', err);
      }
    };

    const debounce = setTimeout(fetchSearchResults, 200);
    return () => clearTimeout(debounce);
  }, [query]);

  const filteredItems = searchItems.filter((item) =>
    query
      ? item.title.toLowerCase().includes(query.toLowerCase()) ||
        item.subtitle.toLowerCase().includes(query.toLowerCase()) ||
        item.category.toLowerCase().includes(query.toLowerCase())
      : true
  );

  const handleSelect = (item: CommandItem) => {
    if (query.trim()) {
      const updated = [query, ...recentSearches.filter((s) => s !== query)].slice(0, 5);
      setRecentSearches(updated);
      localStorage.setItem('autocare_recent_searches', JSON.stringify(updated));
    }
    onClose();
    navigate(item.path);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-start justify-center pt-16 md:pt-24 px-4 transition-opacity">
      <div className="w-full max-w-2xl bg-white rounded-2xl border border-[#D4D4CE] shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Input Header */}
        <div className="relative flex items-center border-b border-[#D4D4CE] px-4 py-3.5 bg-[#F6F6F6]">
          <Search className="w-5 h-5 text-[#287094] mr-3" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            placeholder="Search customers, vehicles, bookings, invoices, inventory (Press Ctrl + K)..."
            className="w-full bg-transparent text-sm font-semibold text-[#023246] placeholder-[#287094]/60 focus:outline-none"
          />
          {query && (
            <button
              onClick={() => setQuery('')}
              className="p-1 text-slate-400 hover:text-slate-600 rounded-lg mr-2"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          <button
            onClick={onClose}
            className="p-1.5 text-xs font-bold text-[#023246] bg-white border border-[#D4D4CE] rounded-lg shadow-2xs hover:bg-[#F6F6F6] cursor-pointer"
          >
            ESC
          </button>
        </div>

        {/* Search Results List */}
        <div className="max-h-96 overflow-y-auto p-2 divide-y divide-[#D4D4CE]/40">
          {!query && recentSearches.length > 0 && (
            <div className="p-3">
              <p className="text-[10px] font-bold text-[#287094] uppercase tracking-wider mb-2 flex items-center gap-1.5">
                <Clock className="w-3 h-3" /> Recent Searches
              </p>
              <div className="flex flex-wrap gap-2">
                {recentSearches.map((term, i) => (
                  <button
                    key={i}
                    onClick={() => setQuery(term)}
                    className="px-2.5 py-1 text-xs font-medium bg-[#F6F6F6] text-[#023246] border border-[#D4D4CE] rounded-lg hover:border-[#287094] transition-all cursor-pointer"
                  >
                    {term}
                  </button>
                ))}
              </div>
            </div>
          )}

          {filteredItems.length === 0 ? (
            <div className="p-8 text-center">
              <Sparkles className="w-8 h-8 text-[#287094] mx-auto mb-2 opacity-50" />
              <p className="text-sm font-bold text-[#023246]">No matching operational records found</p>
              <p className="text-xs text-[#287094] mt-1">Try searching by license plate, customer name, invoice #, or part SKU</p>
            </div>
          ) : (
            filteredItems.map((item, idx) => {
              const IconComp = item.icon;
              return (
                <div
                  key={item.id}
                  onClick={() => handleSelect(item)}
                  className={`flex items-center justify-between p-3 rounded-xl cursor-pointer transition-all ${
                    idx === selectedIndex ? 'bg-[#287094]/10 border border-[#287094]/30' : 'hover:bg-[#F6F6F6]'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-xl bg-[#287094]/10 text-[#287094]">
                      <IconComp className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-[#023246]">{item.title}</p>
                      <p className="text-[11px] text-[#287094] mt-0.5">{item.subtitle}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-[#F6F6F6] text-[#023246] border border-[#D4D4CE]">
                      {item.category}
                    </span>
                    <ArrowRight className="w-3.5 h-3.5 text-[#287094]" />
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer shortcuts */}
        <div className="px-4 py-2 bg-[#F6F6F6] border-t border-[#D4D4CE] flex items-center justify-between text-[11px] text-[#287094] font-medium">
          <div className="flex items-center gap-3">
            <span><kbd className="px-1.5 py-0.5 bg-white border border-[#D4D4CE] rounded-md font-mono text-[10px]">Ctrl</kbd> + <kbd className="px-1.5 py-0.5 bg-white border border-[#D4D4CE] rounded-md font-mono text-[10px]">K</kbd> to toggle</span>
            <span><kbd className="px-1.5 py-0.5 bg-white border border-[#D4D4CE] rounded-md font-mono text-[10px]">Esc</kbd> to close</span>
          </div>
          <span className="font-bold text-[#023246]">AutoCare Enterprise Search</span>
        </div>
      </div>
    </div>
  );
};
