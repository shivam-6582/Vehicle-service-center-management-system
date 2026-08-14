import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, Clock, Wrench, Car, User } from 'lucide-react';
import { BookingRecord, BookingStatus } from '../../types';
import { Badge } from '../ui/Badge';

interface AppointmentCalendarProps {
  bookings: BookingRecord[];
  onSelectBooking: (booking: BookingRecord) => void;
}

export const AppointmentCalendar: React.FC<AppointmentCalendarProps> = ({
  bookings,
  onSelectBooking,
}) => {
  const [viewMode, setViewMode] = useState<'day' | 'week' | 'month'>('week');
  const [currentDate, setCurrentDate] = useState(() => new Date('2026-07-26'));

  const formatDate = (d: Date) => d.toISOString().split('T')[0];

  const getWeekDays = (base: Date) => {
    const days: Date[] = [];
    const dayOfWeek = base.getDay();
    const start = new Date(base);
    start.setDate(base.getDate() - dayOfWeek);
    for (let i = 0; i < 7; i++) {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      days.push(d);
    }
    return days;
  };

  const getMonthDays = (base: Date) => {
    const year = base.getFullYear();
    const month = base.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);

    const days: Date[] = [];
    const startDay = firstDay.getDay();

    for (let i = startDay - 1; i >= 0; i--) {
      const d = new Date(year, month, -i);
      days.push(d);
    }
    for (let i = 1; i <= lastDay.getDate(); i++) {
      days.push(new Date(year, month, i));
    }
    return days;
  };

  const handlePrev = () => {
    const next = new Date(currentDate);
    if (viewMode === 'day') next.setDate(next.getDate() - 1);
    else if (viewMode === 'week') next.setDate(next.getDate() - 7);
    else next.setMonth(next.getMonth() - 1);
    setCurrentDate(next);
  };

  const handleNext = () => {
    const next = new Date(currentDate);
    if (viewMode === 'day') next.setDate(next.getDate() + 1);
    else if (viewMode === 'week') next.setDate(next.getDate() + 7);
    else next.setMonth(next.getMonth() + 1);
    setCurrentDate(next);
  };

  const getStatusBadgeVariant = (s: BookingStatus) => {
    switch (s) {
      case 'Completed':
      case 'Ready For Pickup':
      case 'Ready For Billing':
        return 'success';
      case 'Cancelled':
      case 'Rejected':
        return 'danger';
      case 'In Progress':
      case 'Inspection Started':
      case 'Inspection Completed':
        return 'warning';
      default:
        return 'info';
    }
  };

  const weekDays = getWeekDays(currentDate);
  const monthDays = getMonthDays(currentDate);

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xs overflow-hidden">
      {/* Calendar Bar */}
      <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50/50 dark:bg-slate-950/50">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-1">
            <button
              onClick={handlePrev}
              className="p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => setCurrentDate(new Date('2026-07-26'))}
              className="px-2.5 py-1 text-xs font-bold text-slate-700 dark:text-slate-300 hover:text-blue-600"
            >
              Today
            </button>
            <button
              onClick={handleNext}
              className="p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100 font-mono">
            {currentDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
          </h2>
        </div>

        <div className="flex items-center gap-1 bg-slate-200/60 dark:bg-slate-800/60 p-1 rounded-xl">
          <button
            onClick={() => setViewMode('day')}
            className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
              viewMode === 'day' ? 'bg-white dark:bg-slate-900 text-blue-600 shadow-2xs' : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            Day
          </button>
          <button
            onClick={() => setViewMode('week')}
            className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
              viewMode === 'week' ? 'bg-white dark:bg-slate-900 text-blue-600 shadow-2xs' : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            Week
          </button>
          <button
            onClick={() => setViewMode('month')}
            className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
              viewMode === 'month' ? 'bg-white dark:bg-slate-900 text-blue-600 shadow-2xs' : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            Month
          </button>
        </div>
      </div>

      {/* Week View */}
      {viewMode === 'week' && (
        <div className="grid grid-cols-1 md:grid-cols-7 divide-y md:divide-y-0 md:divide-x divide-slate-200 dark:divide-slate-800">
          {weekDays.map((day, i) => {
            const dateStr = formatDate(day);
            const isToday = dateStr === '2026-07-26';
            const dayBookings = bookings.filter((b) => b.preferredDate === dateStr);

            return (
              <div key={i} className="min-h-[220px] p-2 bg-slate-50/30 dark:bg-slate-950/20 flex flex-col">
                <div
                  className={`p-1.5 rounded-lg text-center mb-2 ${
                    isToday ? 'bg-blue-600 text-white font-bold' : 'text-slate-700 dark:text-slate-300'
                  }`}
                >
                  <p className="text-[10px] uppercase font-bold tracking-wider">
                    {day.toLocaleDateString('en-US', { weekday: 'short' })}
                  </p>
                  <p className="text-sm font-extrabold">{day.getDate()}</p>
                </div>

                <div className="space-y-1.5 flex-1 overflow-y-auto">
                  {dayBookings.map((b) => (
                    <div
                      key={b.bookingId}
                      onClick={() => onSelectBooking(b)}
                      className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-blue-500 cursor-pointer transition-all shadow-2xs space-y-1"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-mono font-bold text-blue-600">{b.bookingId}</span>
                        <Badge variant={getStatusBadgeVariant(b.status)}>{b.status}</Badge>
                      </div>
                      <p className="text-xs font-bold text-slate-900 dark:text-slate-100 truncate">{b.serviceType}</p>
                      <p className="text-[11px] text-slate-500 truncate flex items-center gap-1">
                        <Car className="w-3 h-3 text-slate-400" /> {b.vehicleDetails.make} {b.vehicleDetails.model}
                      </p>
                      <p className="text-[10px] text-slate-400 flex items-center gap-1 font-mono">
                        <Clock className="w-3 h-3 text-slate-400" /> {b.timeSlot.split(' - ')[0]}
                      </p>
                    </div>
                  ))}

                  {dayBookings.length === 0 && (
                    <div className="h-full flex items-center justify-center p-4">
                      <span className="text-[10px] text-slate-400 italic">No bookings</span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Month View */}
      {viewMode === 'month' && (
        <div className="grid grid-cols-7 gap-px bg-slate-200 dark:bg-slate-800">
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
            <div key={d} className="p-2 bg-slate-100 dark:bg-slate-950 text-center text-[10px] font-bold uppercase text-slate-500">
              {d}
            </div>
          ))}
          {monthDays.map((day, idx) => {
            const dateStr = formatDate(day);
            const dayBookings = bookings.filter((b) => b.preferredDate === dateStr);
            const isToday = dateStr === '2026-07-26';

            return (
              <div
                key={idx}
                className={`min-h-[100px] p-1.5 bg-white dark:bg-slate-900 flex flex-col justify-between ${
                  isToday ? 'ring-2 ring-blue-600 z-10' : ''
                }`}
              >
                <div className="flex items-center justify-between text-[11px] font-bold text-slate-400">
                  <span className={isToday ? 'text-blue-600 font-extrabold' : ''}>{day.getDate()}</span>
                  {dayBookings.length > 0 && (
                    <span className="text-[9px] font-bold bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300 px-1 rounded">
                      {dayBookings.length}
                    </span>
                  )}
                </div>

                <div className="space-y-1 mt-1">
                  {dayBookings.slice(0, 2).map((b) => (
                    <div
                      key={b.bookingId}
                      onClick={() => onSelectBooking(b)}
                      className="p-1 rounded bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-[10px] font-medium text-slate-800 dark:text-slate-200 truncate cursor-pointer hover:border-blue-500"
                    >
                      {b.serviceType}
                    </div>
                  ))}
                  {dayBookings.length > 2 && (
                    <span className="text-[9px] text-slate-400 font-bold block text-center">
                      +{dayBookings.length - 2} more
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Day View */}
      {viewMode === 'day' && (
        <div className="p-6 space-y-3">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2">
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              Appointments scheduled for {currentDate.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
            </h3>
            <span className="text-xs font-bold text-blue-600 font-mono">
              {bookings.filter((b) => b.preferredDate === formatDate(currentDate)).length} Appointments
            </span>
          </div>

          <div className="space-y-3">
            {bookings
              .filter((b) => b.preferredDate === formatDate(currentDate))
              .map((b) => (
                <div
                  key={b.bookingId}
                  onClick={() => onSelectBooking(b)}
                  className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/40 hover:border-blue-500 cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-all"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono font-bold text-blue-600">{b.bookingId}</span>
                      <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">{b.serviceType}</h4>
                      <Badge variant={getStatusBadgeVariant(b.status)}>{b.status}</Badge>
                    </div>
                    <p className="text-xs text-slate-500 flex items-center gap-2">
                      <span><User className="w-3 h-3 inline mr-1" />{b.customerName}</span>
                      <span>•</span>
                      <span><Car className="w-3 h-3 inline mr-1" />{b.vehicleDetails.make} {b.vehicleDetails.model} ({b.vehicleDetails.licensePlate})</span>
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="text-xs font-mono text-slate-600 dark:text-slate-400 flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-blue-600" /> {b.timeSlot}
                    </span>
                    <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">₹{b.estimatedCost}</span>
                  </div>
                </div>
              ))}

            {bookings.filter((b) => b.preferredDate === formatDate(currentDate)).length === 0 && (
              <div className="py-12 text-center text-xs text-slate-400">
                No service appointments scheduled for this day.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
