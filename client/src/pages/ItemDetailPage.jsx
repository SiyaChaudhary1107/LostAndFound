import React, { useEffect, useState, useCallback } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Edit3,
  MapPin,
  Package,
  ShieldCheck,
  Tag,
  Trash2,
  User,
} from 'lucide-react';
import { apiRequest } from '../api';
import { formatDate, statusLabel } from '../constants';
import { useAuth } from '../context/AuthContext';
import { StatusBadge, TypeBadge } from '../components/StatusBadge';

export default function ItemDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, refreshUnreadCount } = useAuth();

  const [item, setItem] = useState(null);
  const [myClaim, setMyClaim] = useState(null);
  const [itemClaims, setItemClaims] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const [answer, setAnswer] = useState('');
  const [note, setNote] = useState('');
  const [claimSubmitting, setClaimSubmitting] = useState(false);

  const isOwner = user && item && user._id === item.postedBy?._id;
  const isAdmin = user && user.role === 'admin';
  const canManage = isOwner || isAdmin;

  const loadDetails = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await apiRequest(`/api/items/${id}`);
      setItem(data.item);
      setMyClaim(data.myClaim || null);

      if (
        user &&
        (user.role === 'admin' || user._id === data.item.postedBy?._id) &&
        data.item.type === 'found'
      ) {
        const claimsData = await apiRequest(`/api/claims/item/${id}`);
        setItemClaims(claimsData.claims || []);
      } else {
        setItemClaims([]);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [id, user]);

  useEffect(() => {
    loadDetails();
  }, [loadDetails]);

  async function handleClaimSubmit(e) {
    e.preventDefault();
    setError('');
    setMessage('');
    setClaimSubmitting(true);
    try {
      await apiRequest('/api/claims', {
        method: 'POST',
        body: JSON.stringify({ itemId: id, answer, note }),
      });
      setAnswer('');
      setNote('');
      setMessage('Claim submitted. You will be notified once the finder reviews it.');
      await loadDetails();
      refreshUnreadCount();
    } catch (err) {
      setError(err.message);
    } finally {
      setClaimSubmitting(false);
    }
  }

  async function handleDecision(claimId, decision) {
    setError('');
    setMessage('');
    try {
      await apiRequest(`/api/claims/${claimId}/decision`, {
        method: 'PATCH',
        body: JSON.stringify({ decision }),
      });
      setMessage(`Claim ${decision}.`);
      await loadDetails();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleClaimHandover(claimId) {
    setError('');
    setMessage('');
    try {
      await apiRequest(`/api/claims/${claimId}/handover`, { method: 'PATCH' });
      setMessage('Item marked as handed over.');
      await loadDetails();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleItemHandover() {
    setError('');
    setMessage('');
    try {
      await apiRequest(`/api/items/${id}/handover`, { method: 'PATCH' });
      setMessage('Item marked as handed over.');
      await loadDetails();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDelete() {
    if (!window.confirm('Delete this post permanently?')) return;
    try {
      await apiRequest(`/api/items/${id}`, { method: 'DELETE' });
      navigate('/items');
    } catch (err) {
      setError(err.message);
    }
  }

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <div className="h-4 w-28 bg-gray-200 rounded animate-pulse mb-6" />
        <div className="card p-6 grid grid-cols-1 lg:grid-cols-2 gap-8 animate-pulse">
          <div className="aspect-[4/3] bg-gray-200 rounded-lg" />
          <div className="space-y-4">
            <div className="h-6 bg-gray-200 rounded w-1/3" />
            <div className="h-8 bg-gray-200 rounded w-3/4" />
            <div className="h-24 bg-gray-200 rounded" />
            <div className="h-16 bg-gray-200 rounded" />
          </div>
        </div>
      </div>
    );
  }

  if (!item) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10">
        <div className="alert-error">
          <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
          <span>{error || 'Item not found.'}</span>
        </div>
      </div>
    );
  }

  const isLost = item.type === 'lost';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <Link
        to="/items"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-navy hover:underline"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to items
      </Link>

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

      {/* Two-column detail card: large photo left, details + actions right */}
      <div className="card border-t-4 border-t-navy overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* Left: Photo */}
          <div className="lg:col-span-6 bg-gray-100 border-b lg:border-b-0 lg:border-r border-gray-200 flex items-center justify-center p-4 sm:p-6">
            {item.photo ? (
              <img
                src={item.photo}
                alt={item.title}
                className="w-full max-h-[460px] object-contain rounded-lg bg-white border border-gray-200"
              />
            ) : (
              <div className="w-full aspect-[4/3] rounded-lg border border-dashed border-gray-300 bg-white flex flex-col items-center justify-center gap-2 text-gray-400">
                <Package className="w-12 h-12 stroke-[1.5]" />
                <span className="text-sm font-medium text-gray-500">No photo attached</span>
              </div>
            )}
          </div>

          {/* Right: Details + Claim / Manage actions */}
          <div className="lg:col-span-6 p-6 sm:p-8 flex flex-col">
            <div className="flex flex-wrap items-center gap-2 mb-3">
              <TypeBadge type={item.type} />
              <StatusBadge status={item.status} />
            </div>

            <h1 className="text-2xl font-bold text-gray-900 tracking-tight mb-5">
              {item.title}
            </h1>

            {/* Structured metadata list */}
            <div className="bg-gray-50 border border-gray-200 rounded-lg divide-y divide-gray-200 text-sm mb-5">
              <div className="flex items-center justify-between gap-4 px-4 py-2.5">
                <span className="inline-flex items-center gap-2 text-gray-500">
                  <Tag className="w-4 h-4" />
                  Category
                </span>
                <span className="font-medium text-gray-900">{item.category}</span>
              </div>
              <div className="flex items-center justify-between gap-4 px-4 py-2.5">
                <span className="inline-flex items-center gap-2 text-gray-500">
                  <MapPin className="w-4 h-4" />
                  Location
                </span>
                <span className="font-medium text-gray-900">{item.location}</span>
              </div>
              <div className="flex items-center justify-between gap-4 px-4 py-2.5">
                <span className="inline-flex items-center gap-2 text-gray-500">
                  <Calendar className="w-4 h-4" />
                  Date
                </span>
                <span className="font-medium text-gray-900">{formatDate(item.date)}</span>
              </div>
              <div className="flex items-center justify-between gap-4 px-4 py-2.5">
                <span className="inline-flex items-center gap-2 text-gray-500 shrink-0">
                  <User className="w-4 h-4" />
                  Posted by
                </span>
                <span className="font-medium text-gray-900 text-right">
                  {item.postedBy?.name || 'Student'}
                  {item.postedBy?.rollNumber && (
                    <span className="block sm:inline sm:ml-1 text-xs font-normal text-gray-500">
                      ({item.postedBy.rollNumber})
                    </span>
                  )}
                </span>
              </div>
            </div>

            <div className="mb-6">
              <h2 className="text-xs font-semibold uppercase tracking-wide text-gray-500 mb-1.5">
                Description
              </h2>
              <p className="text-sm text-gray-800 leading-relaxed whitespace-pre-line">
                {item.description}
              </p>
            </div>

            {/* Owner / Admin controls */}
            {canManage && (
              <div className="mt-auto pt-4 border-t border-gray-200 flex flex-wrap gap-2.5">
                <Link to={`/items/${item._id}/edit`} className="btn-outline py-2 text-xs">
                  <Edit3 className="w-3.5 h-3.5" />
                  Edit Post
                </Link>
                {item.status !== 'handed_over' && (
                  <button
                    type="button"
                    onClick={handleItemHandover}
                    className="btn-navy py-2 text-xs"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Mark Handed Over
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleDelete}
                  className="btn-red-outline py-2 px-3 ml-auto"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Delete
                </button>
              </div>
            )}

            {/* Quick CTA inside right column for non-owners */}
            {!canManage && isLost && item.status === 'open' && (
              <div className="mt-auto pt-4 border-t border-gray-200">
                <p className="text-xs text-gray-600 mb-3">
                  Found this item? Post it with the same category and location so the owner gets notified.
                </p>
                <Link
                  to={`/post?type=found&category=${encodeURIComponent(
                    item.category
                  )}&location=${encodeURIComponent(item.location)}`}
                  className="btn-navy w-full"
                >
                  I found this item
                </Link>
              </div>
            )}

            {!canManage && !isLost && (
              <div className="mt-auto pt-4 border-t border-gray-200">
                {myClaim ? (
                  <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 text-sm space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-navy">Your Claim</span>
                      <StatusBadge status={myClaim.status} />
                    </div>
                    <p className="text-xs text-gray-600">
                      <strong>Question:</strong> {item.verificationQuestion}
                    </p>
                    <p className="text-xs text-gray-800">
                      <strong>Your answer (private):</strong> {myClaim.answer}
                    </p>
                    {myClaim.status === 'approved' && (
                      <p className="text-xs text-green-800 bg-green-50 border border-green-200 rounded-md p-2.5">
                        Approved! Open your{' '}
                        <Link to="/profile" className="underline font-semibold">
                          Profile
                        </Link>{' '}
                        to see the finder&apos;s contact details.
                      </p>
                    )}
                  </div>
                ) : item.status !== 'open' ? (
                  <p className="text-sm text-gray-600 bg-gray-50 border border-gray-200 rounded-lg p-3">
                    This item is no longer open for claims ({statusLabel(item.status)}).
                  </p>
                ) : !user ? (
                  <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 text-sm text-gray-700">
                    <p className="mb-3">
                      Think this is yours? Log in to answer the finder&apos;s verification question.
                    </p>
                    <Link to="/login" className="btn-navy w-full">
                      Login to Claim
                    </Link>
                  </div>
                ) : (
                  <form onSubmit={handleClaimSubmit} className="space-y-3">
                    <div className="flex items-start gap-2 bg-blue-50 border border-blue-200 rounded-lg p-3 text-sm text-navy">
                      <ShieldCheck className="w-4 h-4 mt-0.5 shrink-0" />
                      <div>
                        <span className="text-xs font-semibold uppercase block">
                          Verification Question
                        </span>
                        <span className="font-medium text-gray-900">
                          {item.verificationQuestion}
                        </span>
                      </div>
                    </div>

                    <div>
                      <label className="label-text text-xs">
                        Your Answer * (kept private)
                      </label>
                      <textarea
                        required
                        rows={2}
                        minLength={2}
                        maxLength={500}
                        value={answer}
                        onChange={(e) => setAnswer(e.target.value)}
                        className="input-field py-2"
                        placeholder="Only the finder and admin can see this answer."
                      />
                    </div>

                    <div>
                      <label className="label-text text-xs">Note (optional)</label>
                      <input
                        type="text"
                        maxLength={300}
                        value={note}
                        onChange={(e) => setNote(e.target.value)}
                        className="input-field py-2"
                        placeholder="e.g. Free near AB2 after 2 PM"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={claimSubmitting}
                      className="btn-navy w-full"
                    >
                      {claimSubmitting ? 'Submitting claim...' : 'Submit Claim'}
                    </button>
                  </form>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Claim Requests panel ONLY for finder or admin on found items */}
      {!isLost && canManage && (
        <div className="card p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-4 border-b border-gray-200">
            <div>
              <h2 className="text-lg font-bold text-navy">
                Claim Requests ({itemClaims.length})
              </h2>
              <p className="text-xs text-gray-500 mt-0.5">
                Question: <span className="font-medium text-gray-700">{item.verificationQuestion}</span>
              </p>
            </div>
            <span className="text-xs text-gray-500 inline-flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-navy" />
              Answers are private
            </span>
          </div>

          {itemClaims.length === 0 ? (
            <div className="text-center py-6 text-sm text-gray-500">
              No claims have been submitted for this item yet.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {itemClaims.map((claim) => (
                <div
                  key={claim._id}
                  className="border border-gray-200 rounded-lg p-4 text-sm bg-gray-50 flex flex-col"
                >
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <div className="min-w-0">
                      <div className="font-semibold text-gray-900 truncate">
                        {claim.claimant?.name}
                        {claim.claimant?.rollNumber && (
                          <span className="font-normal text-gray-500 ml-1 text-xs">
                            ({claim.claimant.rollNumber})
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-gray-500 truncate">
                        {claim.claimant?.email}
                        {claim.claimant?.phone ? ` | ${claim.claimant.phone}` : ''}
                      </div>
                    </div>
                    <StatusBadge status={claim.status} />
                  </div>

                  <div className="bg-white border border-gray-200 rounded-lg p-3 mb-2 text-xs text-gray-800">
                    <div className="font-semibold text-gray-500 mb-0.5">Answer</div>
                    {claim.answer}
                  </div>
                  {claim.note && (
                    <div className="text-xs text-gray-600 mb-3">
                      <strong>Note:</strong> {claim.note}
                    </div>
                  )}

                  {claim.status === 'pending' && (
                    <div className="flex gap-2 mt-auto pt-2">
                      <button
                        type="button"
                        onClick={() => handleDecision(claim._id, 'approved')}
                        className="btn-navy text-xs py-1.5 px-3"
                      >
                        Approve
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDecision(claim._id, 'rejected')}
                        className="btn-red-outline py-1.5 px-3"
                      >
                        Reject
                      </button>
                    </div>
                  )}

                  {claim.status === 'approved' && (
                    <div className="mt-auto pt-2">
                      <button
                        type="button"
                        onClick={() => handleClaimHandover(claim._id)}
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
      )}
    </div>
  );
}
