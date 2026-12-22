import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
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

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-xl font-bold text-navy">Notifications</h1>
        {notifications.some((n) => !n.read) && (
          <button type="button" onClick={markAllRead} className="btn-outline text-xs">Mark all as read</button>
        )}
      </div>
      {error && <div className="bg-red-50 border border-red-200 text-campusRed text-sm p-3 rounded mb-4">{error}</div>}
      {loading ? (
        <p className="text-sm text-gray-600">Loading notifications...</p>
      ) : notifications.length === 0 ? (
        <div className="bg-white border border-gray-300 rounded p-6 text-sm text-gray-600">
          No notifications yet. Claim updates and possible matches appear here.
        </div>
      ) : (
        <div className="space-y-2">
          {notifications.map((notif) => (
            <div
              key={notif._id}
              className={`border rounded p-4 text-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                notif.read ? 'bg-white border-gray-300 text-gray-700' : 'bg-blue-50 border-navy text-gray-900'
              }`}
            >
              <div>
                <div className="text-xs font-semibold uppercase text-navy mb-0.5">
                  {notif.type === 'match' ? 'Possible Match' : 'Claim Update'}
                </div>
                <p>{notif.message}</p>
                <div className="text-xs text-gray-500 mt-1">
                  {new Date(notif.createdAt).toLocaleString('en-IN')}
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {notif.item?._id && (
                  <Link
                    to={`/items/${notif.item._id}`}
                    onClick={() => !notif.read && markRead(notif._id)}
                    className="btn-outline text-xs py-1"
                  >
                    View Item
                  </Link>
                )}
                {!notif.read && (
                  <button type="button" onClick={() => markRead(notif._id)} className="btn-navy text-xs py-1">
                    Mark Read
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
