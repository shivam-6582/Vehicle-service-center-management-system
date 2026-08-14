import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Bell,
  User,
  LogOut,
  Settings,
  ChevronDown,
  Plus,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { Search } from '../ui/Search';
import { Breadcrumb } from '../ui/Breadcrumb';
import { Button } from '../ui/Button';

import { CommandPalette } from '../ui/CommandPalette';
import { NotificationCenter } from '../ui/NotificationCenter';

export const Navbar: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [showDropdown, setShowDropdown] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [isCommandOpen, setIsCommandOpen] = useState(false);

  return (
    <>
      <CommandPalette isOpen={isCommandOpen} onClose={() => setIsCommandOpen(false)} />

      <header className="sticky top-0 z-20 h-18 px-6 my-3 mr-3 md:my-4 md:mr-4 bg-white rounded-2xl border border-[#D4D4CE] shadow-2xs flex items-center justify-between transition-colors">
        {/* Left: Breadcrumbs */}
        <div className="flex items-center gap-4 min-w-0">
          <Breadcrumb />
        </div>

        {/* Center: Search Bar */}
        <div className="hidden md:block flex-1 max-w-md mx-6">
          <Search onClick={() => setIsCommandOpen(true)} />
        </div>

        {/* Right Controls */}
        <div className="flex items-center gap-3">
          {/* Quick Action Button */}
          <Button
            variant="primary"
            size="sm"
            icon={Plus}
            onClick={() => navigate('/appointments')}
            className="hidden sm:inline-flex"
          >
            New Booking
          </Button>

          {/* Notifications */}
          <div className="relative">
            <button
              onClick={() => setShowNotifications(!showNotifications)}
              className="relative p-2.5 rounded-xl text-[#023246] hover:bg-[#F6F6F6] border border-transparent hover:border-[#D4D4CE] transition-all cursor-pointer"
              title="Notifications"
            >
              <Bell className="w-4 h-4 text-[#023246]" />
              <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-[#287094] ring-2 ring-white" />
            </button>

            <NotificationCenter
              isOpen={showNotifications}
              onClose={() => setShowNotifications(false)}
            />
          </div>

          {/* Profile Dropdown */}
          {user && (
            <div className="relative">
              <button
                onClick={() => setShowDropdown(!showDropdown)}
                className="flex items-center gap-2.5 p-1.5 pl-2 rounded-xl hover:bg-[#F6F6F6] border border-transparent hover:border-[#D4D4CE] transition-all cursor-pointer"
              >
                <img
                  src={user.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.email}`}
                  alt={user.name}
                  className="w-8 h-8 rounded-full border border-[#D4D4CE] object-cover"
                />
                <div className="hidden sm:block text-left">
                  <p className="text-xs font-bold text-[#023246] leading-tight">
                    {user.name}
                  </p>
                  <p className="text-[10px] font-bold text-[#287094] uppercase tracking-wider">
                    {user.role}
                  </p>
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-[#023246]/60" />
              </button>

              {showDropdown && (
                <div className="absolute right-0 mt-3 w-56 bg-white rounded-2xl border border-[#D4D4CE] shadow-xl py-2 z-50">
                  <div className="px-4 py-2.5 border-b border-[#D4D4CE]">
                    <p className="text-xs font-bold text-[#023246]">
                      {user.name}
                    </p>
                    <p className="text-[11px] text-[#287094] truncate">
                      {user.email}
                    </p>
                  </div>

                  <div className="py-1">
                    <button
                      onClick={() => {
                        setShowDropdown(false);
                        navigate('/profile');
                      }}
                      className="w-full text-left px-4 py-2 text-xs font-medium text-[#023246] hover:bg-[#F6F6F6] flex items-center gap-2 cursor-pointer"
                    >
                      <User className="w-3.5 h-3.5 text-[#287094]" /> My Profile
                    </button>

                    <button
                      onClick={() => {
                        setShowDropdown(false);
                        navigate(user.role === 'Admin' ? '/settings' : '/profile');
                      }}
                      className="w-full text-left px-4 py-2 text-xs font-medium text-[#023246] hover:bg-[#F6F6F6] flex items-center gap-2 cursor-pointer"
                    >
                      <Settings className="w-3.5 h-3.5 text-[#287094]" /> Settings
                    </button>
                  </div>

                  <div className="pt-1 border-t border-[#D4D4CE]">
                    <button
                      onClick={() => {
                        setShowDropdown(false);
                        logout();
                        navigate('/login');
                      }}
                      className="w-full text-left px-4 py-2 text-xs font-bold text-red-600 hover:bg-red-50 flex items-center gap-2 cursor-pointer"
                    >
                      <LogOut className="w-3.5 h-3.5" /> Logout
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </header>
    </>
  );
};

