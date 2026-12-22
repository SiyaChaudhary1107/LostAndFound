import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiRequest } from '../api';
import { formatDate, statusLabel } from '../constants';
import { useAuth } from '../context/AuthContext';

export default function ProfilePage() {
  const { user, setUser } = useAuth();
  const [form, setForm] = useState({
    name: user?.name || '',
    rollNumber: user?.rollNumber || '',
    phone: user?.phone || '',
  });
  const [myItems, setMyItems] = useState([]);
  const [myClaims, setMyClaims] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    async function loadProfileData() {
      try {
        const [itemsData, claimsData] = await Promise.all([
          apiRequest('/api/items/my'),
          apiRequest('/api/claims/mine'),
        ]);
        setMyItems(itemsData.items || []);
        setMyClaims(claimsData.claims || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    loadProfileData();
  }, []);

  async function handleSave(e) {
    e.preventDefault();
    setSaving(true);
    setError('');
    setMessage('');
    try {
      const data = await apiRequest('/api/users/profile', {
        method: 'PUT',
        body: JSON.stringify(form),
      });
      setUser(data.user);
      setMessage('Profile updated.');
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 space-y-6">
      <div className="bg-white border border-gray-300 rounded p-6">
        <h1 className="text-xl font-bold text-navy mb-1">My Profile</h1>
        <p className="text-xs text-gray-600 mb-4">
          Email: {user?.email} | Role: {user?.role}
        </p>

        {error && <div className="bg-red-50 border border-red-200 text-campusRed text-sm p-3 rounded mb-3">{error}</div>}
        {message && <div className="bg-green-50 border border-green-300 text-green-800 text-sm p-3 rounded mb-3">{message}</div>}

        <form onSubmit={handleSave} className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-sm font-medium text-gray-800 mb-1">Full Name</label>
            <input
              type="text"
              required
              minLength={2}
              value={form.name}
              onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
              className="input-field"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-800 mb-1">Roll Number</label>
            <input
              type="text"
              value={form.rollNumber}
              onChange={(e) => setForm((p) => ({ ...p, rollNumber: e.target.value }))}
              className="input-field"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-800 mb-1">Phone</label>
            <input
              type="text"
              value={form.phone}
              onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
              className="input-field"
            />
          </div>
          <div className="sm:col-span-3">
            <button type="submit" disabled={saving} className="btn-navy">
              {saving ? 'Saving...' : 'Save Profile'}
            </button>
          </div>
        </form>
      </div>

      {/* My Posted Items */}
      <div className="bg-white border border-gray-300 rounded p-6">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-bold text-navy">My Posted Items ({myItems.length})</h2>
          <Link to="/post" className="btn-outline text-xs py-1">Post New Item</Link>
        </div>

        {loading ? (
          <p className="text-sm text-gray-600">Loading...</p>
        ) : myItems.length === 0 ? (
          <p className="text-sm text-gray-600">You have not posted any items yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-300 text-left">
                  <th className="p-2">Title</th>
                  <th className="p-2">Type</th>
                  <th className="p-2">Location</th>
                  <th className="p-2">Date</th>
                  <th className="p-2">Status</th>
                  <th className="p-2">Claims</th>
                </tr>
              </thead>
              <tbody>
                {myItems.map((item) => (
                  <tr key={item._id} className="border-b border-gray-200">
                    <td className="p-2">
                      <Link to={`/items/${item._id}`} className="text-navy font-medium hover:underline">
                        {item.title}
                      </Link>
                    </td>
                    <td className="p-2 uppercase text-xs font-semibold">{item.type}</td>
                    <td className="p-2">{item.location}</td>
                    <td className="p-2 whitespace-nowrap">{formatDate(item.date)}</td>
                    <td className="p-2">{statusLabel(item.status)}</td>
                    <td className="p-2">
                      {item.pendingClaims > 0 ? (
                        <Link to={`/items/${item._id}`} className="text-campusRed font-semibold hover:underline">
                          {item.pendingClaims} pending
                        </Link>
                      ) : (
                        <span className="text-gray-500">0</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* My Claims */}
      <div className="bg-white border border-gray-300 rounded p-6">
        <h2 className="text-lg font-bold text-navy mb-3">My Claims ({myClaims.length})</h2>
        {loading ? (
          <p className="text-sm text-gray-600">Loading...</p>
        ) : myClaims.length === 0 ? (
          <p className="text-sm text-gray-600">You have not submitted any claims yet.</p>
        ) : (
          <div className="space-y-3">
            {myClaims.map((claim) => (
              <div key={claim._id} className="border border-gray-300 rounded p-4 text-sm bg-gray-50">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                  <Link
                    to={claim.item ? `/items/${claim.item._id}` : '/items'}
                    className="font-semibold text-navy hover:underline"
                  >
                    {claim.item?.title || 'Deleted Item'}
                  </Link>
                  <span className="text-xs font-semibold uppercase px-2 py-0.5 border border-gray-300 bg-white rounded">
                    {claim.status.replace('_', ' ')}
                  </span>
                </div>
                <div className="text-xs text-gray-600 mb-1">
                  Your answer: {claim.answer}
                </div>
                {['approved', 'handed_over'].includes(claim.status) && claim.item?.postedBy && (
                  <div className="mt-2 p-2 bg-green-50 border border-green-300 rounded text-xs text-green-900">
                    <strong>Finder contact for handover:</strong> {claim.item.postedBy.name} |{' '}
                    {claim.item.postedBy.email}
                    {claim.item.postedBy.phone ? ` | ${claim.item.postedBy.phone}` : ''}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
