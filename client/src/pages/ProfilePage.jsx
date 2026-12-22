import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, CheckCircle2, Inbox, Plus } from 'lucide-react';
import { apiRequest } from '../api';
import { formatDate } from '../constants';
import { useAuth } from '../context/AuthContext';
import { StatusBadge, TypeBadge } from '../components/StatusBadge';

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
      setMessage('Profile updated successfully.');
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      {/* Profile Details Card */}
      <section className="card border-t-4 border-t-navy p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-3 mb-6 pb-4 border-b border-gray-100">
          <div>
            <h1 className="text-2xl font-bold text-navy tracking-tight">My Profile</h1>
            <p className="text-sm text-gray-500 mt-0.5">{user?.email}</p>
          </div>
          <span className="inline-flex items-center px-3 py-1 text-xs font-semibold uppercase tracking-wide rounded-md bg-blue-50 text-navy border border-blue-200">
            {user?.role}
          </span>
        </div>

        {error && (
          <div className="alert-error mb-4">
            <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
            <span>{error}</span>
          </div>
        )}
        {message && (
          <div className="alert-success mb-4">
            <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0" />
            <span>{message}</span>
          </div>
        )}

        <form onSubmit={handleSave} className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="label-text" htmlFor="prof-name">
              Full Name
            </label>
            <input
              id="prof-name"
              type="text"
              required
              minLength={2}
              value={form.name}
              onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
              className="input-field"
              placeholder="Your full name"
            />
          </div>
          <div>
            <label className="label-text" htmlFor="prof-roll">
              Roll Number
            </label>
            <input
              id="prof-roll"
              type="text"
              value={form.rollNumber}
              onChange={(e) => setForm((p) => ({ ...p, rollNumber: e.target.value }))}
              className="input-field"
              placeholder="e.g. 2300321540001"
            />
          </div>
          <div>
            <label className="label-text" htmlFor="prof-phone">
              Phone
            </label>
            <input
              id="prof-phone"
              type="text"
              value={form.phone}
              onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
              className="input-field"
              placeholder="e.g. 9876543210"
            />
          </div>
          <div className="sm:col-span-3 pt-1">
            <button type="submit" disabled={saving} className="btn-navy">
              {saving ? 'Saving...' : 'Save Profile'}
            </button>
          </div>
        </form>
      </section>

      {/* My Posted Items */}
      <section className="card p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5 pb-3 border-b border-gray-100">
          <div>
            <h2 className="text-lg font-bold text-navy">
              My Posted Items ({myItems.length})
            </h2>
            <p className="text-xs text-gray-500">Items you reported as lost or found</p>
          </div>
          <Link to="/post" className="btn-navy py-2 text-xs">
            <Plus className="w-4 h-4" />
            Post New Item
          </Link>
        </div>

        {loading ? (
          <div className="space-y-2.5 animate-pulse">
            {[1, 2].map((i) => (
              <div key={i} className="h-12 bg-gray-100 rounded-lg" />
            ))}
          </div>
        ) : myItems.length === 0 ? (
          <div className="text-center py-8">
            <Inbox className="w-8 h-8 text-gray-400 mx-auto mb-2 stroke-[1.5]" />
            <p className="text-sm text-gray-500">You have not posted any items yet.</p>
          </div>
        ) : (
          <>
            {/* Mobile cards */}
            <div className="md:hidden space-y-3">
              {myItems.map((item) => (
                <div key={item._id} className="border border-gray-200 rounded-lg p-3.5 bg-gray-50/70 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <Link to={`/items/${item._id}`} className="text-sm font-semibold text-navy hover:underline">
                      {item.title}
                    </Link>
                    <TypeBadge type={item.type} />
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-gray-600">
                    <span>{item.location} &bull; {formatDate(item.date)}</span>
                    <StatusBadge status={item.status} />
                  </div>
                  {item.pendingClaims > 0 && (
                    <Link to={`/items/${item._id}`} className="inline-block text-xs font-semibold text-campusRed hover:underline">
                      {item.pendingClaims} pending claim(s) to review &rarr;
                    </Link>
                  )}
                </div>
              ))}
            </div>

            {/* Desktop table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-sm border-collapse">
                <thead>
                  <tr className="bg-gray-50 border-y border-gray-200 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
                    <th className="py-3 px-3">Title</th>
                    <th className="py-3 px-3">Type</th>
                    <th className="py-3 px-3">Location</th>
                    <th className="py-3 px-3">Date</th>
                    <th className="py-3 px-3">Status</th>
                    <th className="py-3 px-3">Claims</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {myItems.map((item) => (
                    <tr key={item._id} className="hover:bg-gray-50/80 transition-colors">
                      <td className="py-3 px-3 font-medium">
                        <Link to={`/items/${item._id}`} className="text-navy hover:underline">
                          {item.title}
                        </Link>
                      </td>
                      <td className="py-3 px-3">
                        <TypeBadge type={item.type} />
                      </td>
                      <td className="py-3 px-3 text-gray-700">{item.location}</td>
                      <td className="py-3 px-3 whitespace-nowrap text-gray-600">
                        {formatDate(item.date)}
                      </td>
                      <td className="py-3 px-3">
                        <StatusBadge status={item.status} />
                      </td>
                      <td className="py-3 px-3">
                        {item.pendingClaims > 0 ? (
                          <Link
                            to={`/items/${item._id}`}
                            className="text-xs font-semibold text-campusRed hover:underline"
                          >
                            {item.pendingClaims} pending
                          </Link>
                        ) : (
                          <span className="text-gray-400 text-xs">0</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </section>

      {/* My Claims */}
      <section className="card p-6 sm:p-8">
        <div className="mb-5 pb-3 border-b border-gray-100">
          <h2 className="text-lg font-bold text-navy">My Claims ({myClaims.length})</h2>
          <p className="text-xs text-gray-500">Claims you submitted on found items</p>
        </div>

        {loading ? (
          <div className="space-y-2.5 animate-pulse">
            {[1, 2].map((i) => (
              <div key={i} className="h-16 bg-gray-100 rounded-lg" />
            ))}
          </div>
        ) : myClaims.length === 0 ? (
          <div className="text-center py-8">
            <Inbox className="w-8 h-8 text-gray-400 mx-auto mb-2 stroke-[1.5]" />
            <p className="text-sm text-gray-500">You have not submitted any claims yet.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {myClaims.map((claim) => (
              <div
                key={claim._id}
                className="border border-gray-200 rounded-lg p-4 text-sm bg-gray-50/70 space-y-2"
              >
                <div className="flex items-start justify-between gap-2">
                  <Link
                    to={claim.item ? `/items/${claim.item._id}` : '/items'}
                    className="font-semibold text-navy hover:underline"
                  >
                    {claim.item?.title || 'Deleted Item'}
                  </Link>
                  <StatusBadge status={claim.status} />
                </div>
                <div className="text-xs text-gray-600">
                  <span className="font-medium text-gray-700">Your answer:</span> {claim.answer}
                </div>
                {['approved', 'handed_over'].includes(claim.status) && claim.item?.postedBy && (
                  <div className="p-3 bg-green-50 border border-green-200 rounded-lg text-xs text-green-900">
                    <div className="font-semibold mb-0.5">Finder contact for handover:</div>
                    {claim.item.postedBy.name} &bull; {claim.item.postedBy.email}
                    {claim.item.postedBy.phone ? ` • ${claim.item.postedBy.phone}` : ''}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
