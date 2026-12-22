import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiRequest } from '../api';
import { formatDate, statusLabel } from '../constants';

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

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-6">
      <h1 className="text-xl font-bold text-navy">Admin Dashboard</h1>

      {error && <div className="bg-red-50 border border-red-200 text-campusRed text-sm p-3 rounded">{error}</div>}
      {message && <div className="bg-green-50 border border-green-300 text-green-800 text-sm p-3 rounded">{message}</div>}

      {stats && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {[
            ['Users', stats.totalUsers],
            ['Total Items', stats.totalItems],
            ['Unclaimed', stats.unclaimedItems],
            ['Approved', stats.claimedItems],
            ['Handed Over', stats.handedOverItems],
            ['Pending Claims', stats.pendingClaims],
          ].map(([label, value]) => (
            <div key={label} className="bg-white border border-gray-300 rounded p-3 text-center">
              <div className="text-xl font-bold text-navy">{value}</div>
              <div className="text-xs text-gray-600">{label}</div>
            </div>
          ))}
        </div>
      )}

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-gray-300 pb-2">
        {[
          ['unclaimed', 'Unclaimed Items'],
          ['allItems', 'All Posts'],
          ['claims', 'Claims'],
          ['users', 'Manage Users'],
        ].map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setTab(key)}
            className={tab === key ? 'btn-navy text-xs' : 'btn-outline text-xs'}
          >
            {label}
          </button>
        ))}
      </div>

      {loading ? (
        <p className="text-sm text-gray-600">Loading admin data...</p>
      ) : tab === 'unclaimed' || tab === 'allItems' ? (
        <div className="bg-white border border-gray-300 rounded p-4 overflow-x-auto">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-300 text-left">
                <th className="p-2">Item</th>
                <th className="p-2">Type</th>
                <th className="p-2">Category</th>
                <th className="p-2">Location</th>
                <th className="p-2">Date</th>
                <th className="p-2">Posted By</th>
                <th className="p-2">Status</th>
                <th className="p-2">Action</th>
              </tr>
            </thead>
            <tbody>
              {visibleItems.map((item) => (
                <tr key={item._id} className="border-b border-gray-200">
                  <td className="p-2">
                    <Link to={`/items/${item._id}`} className="text-navy font-medium hover:underline">
                      {item.title}
                    </Link>
                  </td>
                  <td className="p-2 uppercase text-xs font-semibold">{item.type}</td>
                  <td className="p-2">{item.category}</td>
                  <td className="p-2">{item.location}</td>
                  <td className="p-2 whitespace-nowrap">{formatDate(item.date)}</td>
                  <td className="p-2 text-xs">
                    {item.postedBy?.name}<br />
                    <span className="text-gray-500">{item.postedBy?.email}</span>
                  </td>
                  <td className="p-2">{statusLabel(item.status)}</td>
                  <td className="p-2">
                    <button type="button" onClick={() => handleRemoveItem(item._id)} className="btn-red text-xs py-1 px-2">
                      Remove
                    </button>
                  </td>
                </tr>
              ))}
              {visibleItems.length === 0 && (
                <tr><td colSpan={8} className="p-4 text-center text-gray-600">No items found.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      ) : tab === 'claims' ? (
        <div className="bg-white border border-gray-300 rounded p-4 space-y-3">
          {claims.length === 0 ? (
            <p className="text-sm text-gray-600">No claims yet.</p>
          ) : (
            claims.map((claim) => (
              <div key={claim._id} className="border border-gray-300 rounded p-3 text-sm bg-gray-50">
                <div className="flex flex-wrap justify-between gap-2 mb-1">
                  <div>
                    <strong>{claim.item?.title || 'Deleted Item'}</strong> — claimed by{' '}
                    <strong>{claim.claimant?.name}</strong> ({claim.claimant?.email})
                  </div>
                  <span className="text-xs font-semibold uppercase px-2 py-0.5 bg-white border border-gray-300 rounded">
                    {claim.status.replace('_', ' ')}
                  </span>
                </div>
                <div className="text-xs text-gray-700 mb-1">Q: {claim.item?.verificationQuestion}</div>
                <div className="mb-2"><strong>Answer:</strong> {claim.answer}</div>
                {claim.status === 'pending' && (
                  <div className="flex gap-2">
                    <button type="button" onClick={() => handleClaimDecision(claim._id, 'approved')} className="btn-navy text-xs py-1">Approve</button>
                    <button type="button" onClick={() => handleClaimDecision(claim._id, 'rejected')} className="btn-red text-xs py-1">Reject</button>
                  </div>
                )}
                {claim.status === 'approved' && (
                  <button type="button" onClick={() => handleHandover(claim._id)} className="btn-navy text-xs py-1">Mark Handed Over</button>
                )}
              </div>
            ))
          )}
        </div>
      ) : (
        <div className="bg-white border border-gray-300 rounded p-4 overflow-x-auto">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-300 text-left">
                <th className="p-2">Name</th>
                <th className="p-2">Email</th>
                <th className="p-2">Roll No.</th>
                <th className="p-2">Role</th>
                <th className="p-2">Posts</th>
                <th className="p-2">Claims</th>
                <th className="p-2">Status</th>
                <th className="p-2">Action</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u._id} className="border-b border-gray-200">
                  <td className="p-2 font-medium">{u.name}</td>
                  <td className="p-2 text-xs">{u.email}</td>
                  <td className="p-2 text-xs">{u.rollNumber || '-'}</td>
                  <td className="p-2 uppercase text-xs font-semibold">{u.role}</td>
                  <td className="p-2">{u.itemsPosted}</td>
                  <td className="p-2">{u.claimsSubmitted}</td>
                  <td className="p-2">
                    <span className={u.isBlocked ? 'text-campusRed font-semibold text-xs' : 'text-green-800 text-xs'}>
                      {u.isBlocked ? 'Blocked' : 'Active'}
                    </span>
                  </td>
                  <td className="p-2">
                    {u.role !== 'admin' ? (
                      <div className="flex gap-2">
                        <button type="button" onClick={() => handleToggleBlock(u._id)} className="btn-outline text-xs py-1 px-2">
                          {u.isBlocked ? 'Unblock' : 'Block'}
                        </button>
                        <button type="button" onClick={() => handleDeleteUser(u._id)} className="btn-red text-xs py-1 px-2">
                          Delete
                        </button>
                      </div>
                    ) : (
                      <span className="text-xs text-gray-500">Admin</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
