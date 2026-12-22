import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, ArrowRight, Bell, Check, CheckCheck } from 'lucide-react';
import { apiRequest } from '../api';
import { useAuth } from '../context/AuthContext';

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { setUnreadCount } = useAuth();

  async function loadNotifications() {
    setLoading(true);
    try {
      const data = await apiRequest('/api/notifications');
      setNotifications(data.notifications || []);
      setUnreadCount(data.unreadCount || 0);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadNotifications();
  }, []);

  async function markRead(id) {
    try {
      await apiRequest(`/api/notifications/${id}/read`, { method: 'PATCH' });
      setNotifications((prev) => prev.map((n) => (n._id === id ? { ...n, read: true } : n)));
      setUnreadCount((c) => Math.max(0, c - 1));
    } catch (err) {
      setError(err.message);
    }
  }

  async function markAllRead() {
    try {
      await apiRequest('/api/notifications/read-all', { method: 'PATCH' });
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
      setUnreadCount(0);
    } catch (err) {
      setError(err.message);
    }
  }

  const hasUnread = notifications.some((n) => !n.read);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-navy tracking-tight">Notifications</h1>
          <p className="text-xs text-gray-500 mt-0.5">
            In-app updates for claims and possible item matches
          </p>
        </div>
        {hasUnread && (
          <button type="button" onClick={markAllRead} className="btn-outline py-2 text-xs">
            <CheckCheck className="w-4 h-4 text-navy" />
            Mark all as read
          </button>
        )}
      </div>

      {error && (
        <div className="alert-error mb-4">
          <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="card p-4 animate-pulse space-y-2">
              <div className="h-3 bg-gray-200 rounded w-24" />
              <div className="h-4 bg-gray-200 rounded w-3/4" />
            </div>
          ))}
        </div>
      ) : notifications.length === 0 ? (
        <div className="card p-10 text-center">
          <Bell className="w-10 h-10 text-gray-400 mx-auto mb-3 stroke-[1.5]" />
          <h3 className="text-sm font-semibold text-gray-900 mb-1">All caught up</h3>
          <p className="text-xs text-gray-500 mb-4">
            Possible item matches and claim updates will appear here.
          </p>
          <Link to="/items" className="btn-outline text-xs py-2">
            Browse items
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {notifications.map((notif) => {
            const isMatch = notif.type === 'match';
            return (
              <div
                key={notif._id}
                className={`card p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors ${
                  notif.read ? 'bg-white' : 'border-l-4 border-l-navy bg-blue-50/40'
                }`}
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span
                      className={`inline-flex items-center px-2 py-0.5 text-[11px] font-semibold rounded-md border ${
                        isMatch
                          ? 'bg-amber-50 text-amber-800 border-amber-200'
                          : 'bg-blue-50 text-navy border-blue-200'
                      }`}
                    >
                      {isMatch ? 'Possible Match' : 'Claim Update'}
                    </span>
                    {!notif.read && (
                      <span className="w-2 h-2 rounded-full bg-campusRed" title="Unread" />
                    )}
                  </div>

                  <p className="text-sm text-gray-800">{notif.message}</p>
                  <div className="text-xs text-gray-400">
                    {new Date(notif.createdAt).toLocaleString('en-IN')}
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {notif.item?._id && (
                    <Link
                      to={`/items/${notif.item._id}`}
                      onClick={() => !notif.read && markRead(notif._id)}
                      className="btn-outline py-1.5 px-3 text-xs"
                    >
                      View Item
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  )}
                  {!notif.read && (
                    <button
                      type="button"
                      onClick={() => markRead(notif._id)}
                      className="btn-navy py-1.5 px-3 text-xs"
                    >
                      <Check className="w-3.5 h-3.5" />
                      Read
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
