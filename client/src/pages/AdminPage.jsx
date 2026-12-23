import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  CheckCircle2,
  ClipboardList,
  Inbox,
  Package,
  Trash2,
  Users,
} from 'lucide-react';
import { apiRequest } from '../api';
import { formatDate } from '../constants';
import { StatusBadge, TypeBadge } from '../components/StatusBadge';

export default function AdminPage() {
  const [tab, setTab] = useState('unclaimed');
  const [stats, setStats] = useState(null);
  const [items, setItems] = useState([]);
  const [users, setUsers] = useState([]);
  const [claims, setClaims] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  async function loadAll() {
    setLoading(true);
    setError('');
    try {
      const [overviewData, itemsData, usersData, claimsData] = await Promise.all([
        apiRequest('/api/admin/overview'),
        apiRequest('/api/admin/items'),
        apiRequest('/api/admin/users'),
        apiRequest('/api/admin/claims'),
      ]);
      setStats(overviewData.stats);
      setItems(itemsData.items || []);
      setUsers(usersData.users || []);
      setClaims(claimsData.claims || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAll();
  }, []);

  async function handleRemoveItem(id) {
    if (!window.confirm('Remove this post?')) return;
    setMessage('');
    try {
      await apiRequest(`/api/admin/items/${id}`, { method: 'DELETE' });
      setMessage('Post removed.');
      loadAll();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleToggleBlock(id) {
    setMessage('');
    try {
      await apiRequest(`/api/admin/users/${id}/block`, { method: 'PATCH' });
      setMessage('User status updated.');
      loadAll();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDeleteUser(id) {
    if (!window.confirm('Delete this user and all their posts/claims?')) return;
    setMessage('');
    try {
      await apiRequest(`/api/admin/users/${id}`, { method: 'DELETE' });
      setMessage('User deleted.');
      loadAll();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleClaimDecision(claimId, decision) {
    setMessage('');
    try {
      await apiRequest(`/api/claims/${claimId}/decision`, {
        method: 'PATCH',
        body: JSON.stringify({ decision }),
      });
      setMessage(`Claim ${decision}.`);
      loadAll();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleHandover(claimId) {
    setMessage('');
    try {
      await apiRequest(`/api/claims/${claimId}/handover`, { method: 'PATCH' });
      setMessage('Item marked handed over.');
      loadAll();
    } catch (err) {
      setError(err.message);
    }
  }

  const visibleItems = tab === 'unclaimed' ? items.filter((i) => i.status === 'open') : items;

  const statCards = stats
    ? [
        { label: 'Users', value: stats.totalUsers, icon: Users, accent: 'text-navy' },
        { label: 'Total Items', value: stats.totalItems, icon: Package, accent: 'text-navy' },
        { label: 'Unclaimed', value: stats.unclaimedItems, icon: ClipboardList, accent: 'text-campusRed' },
        { label: 'Approved', value: stats.claimedItems, icon: CheckCircle2, accent: 'text-amber-700' },
        { label: 'Handed Over', value: stats.handedOverItems, icon: CheckCircle2, accent: 'text-green-700' },
        { label: 'Pending Claims', value: stats.pendingClaims, icon: ClipboardList, accent: 'text-campusRed' },
      ]
    : [];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-navy tracking-tight">Admin Dashboard</h1>
        <p className="text-xs text-gray-500 mt-0.5">
          Moderate posts, review claims, and manage student accounts
        </p>
      </div>

      {error && (
        <div className="alert-error">
          <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}
      {message && (
        <div className="alert-success">
          <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0" />
          <span>{message}</span>
        </div>
      )}

      {/* KPI Summary Cards */}
      {stats && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
          {statCards.map(({ label, value, icon: Icon, accent }) => (
            <div key={label} className="card p-4">
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-xs font-medium text-gray-500">{label}</span>
                <Icon className={`w-4 h-4 ${accent}`} />
              </div>
              <div className="text-2xl font-bold text-gray-900">{value}</div>
            </div>
          ))}
        </div>
      )}

      {/* Scrollable Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-1 border-b border-gray-200">
        {[
          ['unclaimed', `Unclaimed (${items.filter((i) => i.status === 'open').length})`],
          ['allItems', `All Posts (${items.length})`],
          ['claims', `Claims (${claims.length})`],
          ['users', `Manage Users (${users.length})`],
        ].map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setTab(key)}
            className={`whitespace-nowrap px-4 py-2 text-xs font-semibold rounded-t-lg border-b-2 transition-colors ${
              tab === key
                ? 'border-navy text-navy bg-white'
                : 'border-transparent text-gray-600 hover:text-navy hover:bg-white/60'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="card p-8 space-y-3 animate-pulse">
          <div className="h-10 bg-gray-100 rounded" />
          <div className="h-10 bg-gray-100 rounded" />
          <div className="h-10 bg-gray-100 rounded" />
        </div>
      ) : tab === 'unclaimed' || tab === 'allItems' ? (
        <div className="card p-4 sm:p-6">
          {visibleItems.length === 0 ? (
            <div className="text-center py-8">
              <Inbox className="w-8 h-8 text-gray-400 mx-auto mb-2 stroke-[1.5]" />
              <p className="text-sm text-gray-500">No items found in this view.</p>
            </div>
          ) : (
            <>
              {/* Mobile card list (prevents horizontal clipping) */}
              <div className="lg:hidden space-y-3">
                {visibleItems.map((item) => (
                  <div
                    key={item._id}
                    className="border border-gray-200 rounded-lg p-4 bg-gray-50/70 space-y-2.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <Link
                        to={`/items/${item._id}`}
                        className="text-sm font-semibold text-navy hover:underline"
                      >
                        {item.title}
                      </Link>
                      <TypeBadge type={item.type} />
                    </div>
                    <div className="text-xs text-gray-600 space-y-0.5">
                      <div>
                        {item.category} &bull; {item.location} &bull; {formatDate(item.date)}
                      </div>
                      <div className="text-gray-500">
                        By {item.postedBy?.name} ({item.postedBy?.email})
                      </div>
                    </div>
                    <div className="flex items-center justify-between pt-2 border-t border-gray-200">
                      <StatusBadge status={item.status} />
                      <button
                        type="button"
                        onClick={() => handleRemoveItem(item._id)}
                        className="btn-red-outline"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Remove
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Desktop table */}
              <div className="hidden lg:block overflow-x-auto">
                <table className="w-full text-sm border-collapse">
                  <thead>
                    <tr className="bg-gray-50 border-y border-gray-200 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
                      <th className="py-3 px-3">Item</th>
                      <th className="py-3 px-3">Type</th>
                      <th className="py-3 px-3">Category</th>
                      <th className="py-3 px-3">Location</th>
                      <th className="py-3 px-3">Date</th>
                      <th className="py-3 px-3">Posted By</th>
                      <th className="py-3 px-3">Status</th>
                      <th className="py-3 px-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {visibleItems.map((item) => (
                      <tr key={item._id} className="hover:bg-gray-50/80 transition-colors">
                        <td className="py-3 px-3 font-medium">
                          <Link
                            to={`/items/${item._id}`}
                            className="text-navy hover:underline"
                          >
                            {item.title}
                          </Link>
                        </td>
                        <td className="py-3 px-3">
                          <TypeBadge type={item.type} />
                        </td>
                        <td className="py-3 px-3 text-gray-700">{item.category}</td>
                        <td className="py-3 px-3 text-gray-700">{item.location}</td>
                        <td className="py-3 px-3 whitespace-nowrap text-gray-600">
                          {formatDate(item.date)}
                        </td>
                        <td className="py-3 px-3 text-xs">
                          <div className="font-medium text-gray-800">{item.postedBy?.name}</div>
                          <div className="text-gray-500">{item.postedBy?.email}</div>
                        </td>
                        <td className="py-3 px-3">
                          <StatusBadge status={item.status} />
                        </td>
                        <td className="py-3 px-3 text-right">
                          <button
                            type="button"
                            onClick={() => handleRemoveItem(item._id)}
                            className="btn-red-outline"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            Remove
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>
      ) : tab === 'claims' ? (
        <div className="card p-4 sm:p-6">
          {claims.length === 0 ? (
            <div className="text-center py-8">
              <Inbox className="w-8 h-8 text-gray-400 mx-auto mb-2 stroke-[1.5]" />
              <p className="text-sm text-gray-500">No claims submitted yet.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {claims.map((claim) => (
                <div
                  key={claim._id}
                  className="border border-gray-200 rounded-lg p-4 text-sm bg-gray-50/70 flex flex-col"
                >
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div>
                      <div className="font-semibold text-navy">
                        {claim.item?.title || 'Deleted Item'}
                      </div>
                      <div className="text-xs text-gray-500">
                        Claimant: {claim.claimant?.name} ({claim.claimant?.email})
                      </div>
                    </div>
                    <StatusBadge status={claim.status} />
                  </div>

                  <div className="text-xs text-gray-600 mb-2">
                    <strong>Q:</strong> {claim.item?.verificationQuestion}
                  </div>
                  <div className="bg-white border border-gray-200 rounded-lg p-2.5 text-xs text-gray-800 mb-3">
                    <strong>Answer:</strong> {claim.answer}
                  </div>

                  {claim.status === 'pending' && (
                    <div className="flex gap-2 mt-auto">
                      <button
                        type="button"
                        onClick={() => handleClaimDecision(claim._id, 'approved')}
                        className="btn-navy text-xs py-1.5 px-3"
                      >
                        Approve
                      </button>
                      <button
                        type="button"
                        onClick={() => handleClaimDecision(claim._id, 'rejected')}
                        className="btn-red-outline py-1.5 px-3"
                      >
                        Reject
                      </button>
                    </div>
                  )}
                  {claim.status === 'approved' && (
                    <div className="mt-auto">
                      <button
                        type="button"
                        onClick={() => handleHandover(claim._id)}
                        className="btn-navy text-xs py-1.5 px-3"
                      >
                        Mark Handed Over
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        <div className="card p-4 sm:p-6">
          {/* Mobile card list for users */}
          <div className="lg:hidden space-y-3">
            {users.map((u) => (
              <div
                key={u._id}
                className="border border-gray-200 rounded-lg p-4 bg-gray-50/70 space-y-2.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-sm font-semibold text-gray-900">{u.name}</div>
                    <div className="text-xs text-gray-500">{u.email}</div>
                  </div>
                  <StatusBadge status={u.isBlocked ? 'blocked' : 'active'} />
                </div>
                <div className="flex flex-wrap gap-3 text-xs text-gray-600">
                  <span>Roll: {u.rollNumber || '-'}</span>
                  <span>Posts: {u.itemsPosted}</span>
                  <span>Claims: {u.claimsSubmitted}</span>
                </div>
                {u.role !== 'admin' ? (
                  <div className="flex gap-2 pt-2 border-t border-gray-200">
                    <button
                      type="button"
                      onClick={() => handleToggleBlock(u._id)}
                      className="btn-outline text-xs py-1.5 px-3"
                    >
                      {u.isBlocked ? 'Unblock' : 'Block'}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteUser(u._id)}
                      className="btn-red-outline py-1.5 px-3"
                    >
                      Delete
                    </button>
                  </div>
                ) : (
                  <div className="text-xs font-medium text-navy pt-1">Admin account</div>
                )}
              </div>
            ))}
          </div>

          {/* Desktop table for users */}
          <div className="hidden lg:block overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="bg-gray-50 border-y border-gray-200 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
                  <th className="py-3 px-3">Name</th>
                  <th className="py-3 px-3">Email</th>
                  <th className="py-3 px-3">Roll No.</th>
                  <th className="py-3 px-3">Role</th>
                  <th className="py-3 px-3">Posts</th>
                  <th className="py-3 px-3">Claims</th>
                  <th className="py-3 px-3">Status</th>
                  <th className="py-3 px-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {users.map((u) => (
                  <tr key={u._id} className="hover:bg-gray-50/80 transition-colors">
                    <td className="py-3 px-3 font-medium text-gray-900">{u.name}</td>
                    <td className="py-3 px-3 text-xs text-gray-600">{u.email}</td>
                    <td className="py-3 px-3 text-xs text-gray-600">{u.rollNumber || '-'}</td>
                    <td className="py-3 px-3 uppercase text-xs font-semibold text-gray-700">
                      {u.role}
                    </td>
                    <td className="py-3 px-3 text-gray-700">{u.itemsPosted}</td>
                    <td className="py-3 px-3 text-gray-700">{u.claimsSubmitted}</td>
                    <td className="py-3 px-3">
                      <StatusBadge status={u.isBlocked ? 'blocked' : 'active'} />
                    </td>
                    <td className="py-3 px-3 text-right">
                      {u.role !== 'admin' ? (
                        <div className="inline-flex gap-2">
                          <button
                            type="button"
                            onClick={() => handleToggleBlock(u._id)}
                            className="btn-outline text-xs py-1 px-2.5"
                          >
                            {u.isBlocked ? 'Unblock' : 'Block'}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteUser(u._id)}
                            className="btn-red-outline py-1 px-2.5"
                          >
                            Delete
                          </button>
                        </div>
                      ) : (
                        <span className="text-xs text-gray-400">Admin</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Recent Activity Timeline derived from real database items & claims */}
      {!loading && (items.length > 0 || claims.length > 0) && (
        <div className="card p-5 sm:p-6">
          <div className="flex items-center justify-between mb-4 pb-2 border-b border-gray-100">
            <h2 className="text-base font-bold text-navy">Recent Activity</h2>
            <span className="text-xs text-gray-500">Latest posts &amp; claims</span>
          </div>
          <div className="space-y-3">
            {[
              ...items.slice(0, 3).map((i) => ({
                id: `item-${i._id}`,
                action: `${i.type === 'lost' ? 'Lost' : 'Found'} Item Reported`,
                detail: `${i.title} (${i.location}) by ${i.postedBy?.name || 'Student'}`,
                time: formatDate(i.date),
              })),
              ...claims.slice(0, 2).map((c) => ({
                id: `claim-${c._id}`,
                action: `Claim ${c.status.replace('_', ' ')}`,
                detail: `${c.item?.title || 'Item'} — ${c.claimant?.name || 'Student'}`,
                time: new Date(c.createdAt).toLocaleDateString('en-IN'),
              })),
            ].map((entry) => (
              <div
                key={entry.id}
                className="flex items-start justify-between gap-4 text-sm border-l-2 border-navy pl-3.5 py-0.5"
              >
                <div>
                  <div className="font-semibold text-gray-900 capitalize">{entry.action}</div>
                  <div className="text-xs text-gray-600">{entry.detail}</div>
                </div>
                <span className="text-xs text-gray-400 whitespace-nowrap">{entry.time}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
