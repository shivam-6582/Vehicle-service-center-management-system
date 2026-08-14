import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Bell,
  Check,
  CheckCheck,
  Trash2,
  X,
  AlertTriangle,
  Calendar,
  Car,
  FileText,
  CreditCard,
  Package,
  Wrench,
  Info,
} from 'lucide-react';
import { NotificationService, NotificationItem } from '../../services/notificationService';

export const NotificationCenter: React.FC<{ isOpen: boolean; onClose: () => void }> = ({
  isOpen,
  onClose,
}) => {
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [filterUnread, setFilterUnread] = useState(false);
  const [loading, setLoading] = useState(false);

  const fetchNotifications = async () => {
    setLoading(true);
    try {
      const res = await NotificationService.getNotifications();
      if (res.success) {
        setNotifications(res.notifications);
        setUnreadCount(res.unreadCount);
      }
    } catch (err) {
      console.error('Error loading notifications', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      fetchNotifications();
    }
  }, [isOpen]);

  const handleMarkAsRead = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await NotificationService.markAsRead(id);
      fetchNotifications();
    } catch (err) {
      console.error(err);
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await NotificationService.markAllAsRead();
      fetchNotifications();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await NotificationService.deleteNotification(id);
      fetchNotifications();
    } catch (err) {
      console.error(err);
    }
  };

  const handleClearAll = async () => {
    try {
      await NotificationService.clearAll();
      fetchNotifications();
    } catch (err) {
      console.error(err);
    }
  };

  const handleNotificationClick = (notif: NotificationItem) => {
    if (!notif.isRead) {
      NotificationService.markAsRead(notif._id).catch(() => {});
    }
    if (notif.link) {
      onClose();
      navigate(notif.link);
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'New Booking':
        return <Calendar className="w-4 h-4 text-[#287094]" />;
      case 'Vehicle Ready':
        return <Car className="w-4 h-4 text-emerald-600" />;
      case 'Invoice Generated':
        return <FileText className="w-4 h-4 text-amber-600" />;
      case 'Payment Received':
        return <CreditCard className="w-4 h-4 text-green-600" />;
      case 'Low Stock':
        return <AlertTriangle className="w-4 h-4 text-rose-600" />;
      case 'Service Completed':
        return <Wrench className="w-4 h-4 text-blue-600" />;
      default:
        return <Info className="w-4 h-4 text-[#287094]" />;
    }
  };

  if (!isOpen) return null;

  const displayedList = filterUnread ? notifications.filter((n) => !n.isRead) : notifications;

  return (
    <div className="absolute right-0 mt-3 w-80 sm:w-96 bg-white rounded-2xl border border-[#D4D4CE] shadow-2xl z-50 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
      {/* Header */}
      <div className="p-4 bg-[#F6F6F6] border-b border-[#D4D4CE] flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Bell className="w-4 h-4 text-[#023246]" />
          <h3 className="text-xs font-bold text-[#023246] uppercase tracking-wider">
            Notification Hub
          </h3>
          {unreadCount > 0 && (
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#287094] text-white">
              {unreadCount} New
            </span>
          )}
        </div>
        <button
          onClick={onClose}
          className="p-1 rounded-lg hover:bg-white text-[#023246] transition-all cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Filter and Bulk Action Controls */}
      <div className="px-4 py-2 border-b border-[#D4D4CE] flex items-center justify-between text-xs bg-white">
        <button
          onClick={() => setFilterUnread(!filterUnread)}
          className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
            filterUnread ? 'bg-[#287094] text-white' : 'bg-[#F6F6F6] text-[#023246] hover:bg-[#D4D4CE]/50'
          }`}
        >
          {filterUnread ? 'Showing Unread' : 'Filter Unread'}
        </button>

        <div className="flex items-center gap-2">
          {unreadCount > 0 && (
            <button
              onClick={handleMarkAllRead}
              className="text-[11px] font-bold text-[#287094] hover:underline flex items-center gap-1 cursor-pointer"
            >
              <CheckCheck className="w-3.5 h-3.5" /> Mark All Read
            </button>
          )}
          {notifications.length > 0 && (
            <button
              onClick={handleClearAll}
              className="text-[11px] font-bold text-rose-600 hover:underline flex items-center gap-1 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" /> Clear All
            </button>
          )}
        </div>
      </div>

      {/* Notification List */}
      <div className="max-h-96 overflow-y-auto divide-y divide-[#D4D4CE]/50">
        {displayedList.length === 0 ? (
          <div className="p-8 text-center text-xs text-[#287094]">
            <Bell className="w-8 h-8 text-[#287094]/40 mx-auto mb-2" />
            <p className="font-bold text-[#023246]">No notifications to display</p>
            <p className="text-[11px] mt-0.5">All operational alerts are up to date</p>
          </div>
        ) : (
          displayedList.map((notif) => (
            <div
              key={notif._id}
              onClick={() => handleNotificationClick(notif)}
              className={`p-3.5 flex items-start gap-3 transition-all cursor-pointer relative ${
                !notif.isRead ? 'bg-[#287094]/5 hover:bg-[#287094]/10' : 'hover:bg-[#F6F6F6]'
              }`}
            >
              {!notif.isRead && (
                <span className="absolute left-1.5 top-5 w-2 h-2 rounded-full bg-[#287094]" />
              )}
              <div className="p-2 rounded-xl bg-white border border-[#D4D4CE] shadow-2xs shrink-0 mt-0.5">
                {getTypeIcon(notif.type)}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-1">
                  <p className="text-xs font-bold text-[#023246] truncate">{notif.title}</p>
                  <span className="text-[10px] text-[#287094] shrink-0 font-medium">
                    {notif.createdAt ? new Date(notif.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Now'}
                  </span>
                </div>
                <p className="text-[11px] text-[#023246]/80 mt-0.5 line-clamp-2 leading-relaxed">
                  {notif.message}
                </p>
              </div>

              {/* Actions */}
              <div className="flex flex-col gap-1 shrink-0">
                {!notif.isRead && (
                  <button
                    onClick={(e) => handleMarkAsRead(notif._id, e)}
                    title="Mark as read"
                    className="p-1 rounded-md text-[#287094] hover:bg-white cursor-pointer"
                  >
                    <Check className="w-3.5 h-3.5" />
                  </button>
                )}
                <button
                  onClick={(e) => handleDelete(notif._id, e)}
                  title="Delete notification"
                  className="p-1 rounded-md text-slate-400 hover:text-rose-600 hover:bg-white cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      <div className="p-2.5 bg-[#F6F6F6] border-t border-[#D4D4CE] text-center text-[10px] text-[#287094] font-bold">
        Enterprise Real-Time Alert Engine
      </div>
    </div>
  );
};
