import React, { useEffect, useState, useCallback } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { apiRequest } from '../api';
import { formatDate, statusLabel } from '../constants';
import { useAuth } from '../context/AuthContext';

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

  if (loading) return <div className="max-w-4xl mx-auto px-4 py-8 text-sm text-gray-600">Loading item details...</div>;
  if (!item) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="bg-red-50 border border-red-200 text-campusRed text-sm p-4 rounded">{error || 'Item not found.'}</div>
      </div>
    );
  }

  const isLost = item.type === 'lost';

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-6">
      <Link to="/items" className="text-sm text-navy hover:underline inline-block">&larr; Back to items</Link>
      {error && <div className="bg-red-50 border border-red-200 text-campusRed text-sm p-3 rounded">{error}</div>}
      {message && <div className="bg-green-50 border border-green-300 text-green-800 text-sm p-3 rounded">{message}</div>}

      <div className="bg-white border border-gray-300 rounded overflow-hidden">
        {item.photo && (
          <div className="bg-gray-100 border-b border-gray-200 flex justify-center p-4">
            <img src={item.photo} alt={item.title} className="max-h-[420px] w-auto object-contain rounded border border-gray-200 bg-white" />
          </div>
        )}

        <div className="p-6">
          <div className="flex flex-wrap items-center gap-2 mb-3">
            <span className={`text-xs font-semibold px-2.5 py-0.5 rounded uppercase ${isLost ? 'bg-campusRed text-white' : 'bg-navy text-white'}`}>
              {isLost ? 'Lost Item' : 'Found Item'}
            </span>
            <span className="text-xs font-medium px-2.5 py-0.5 rounded border border-gray-300 bg-gray-50 text-gray-800">
              Status: {statusLabel(item.status)}
            </span>
          </div>

          <h1 className="text-2xl font-bold text-gray-900 mb-3">{item.title}</h1>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm text-gray-700 bg-gray-50 border border-gray-200 rounded p-3 mb-4">
            <div><strong>Category:</strong> {item.category}</div>
            <div><strong>Location:</strong> {item.location}</div>
            <div><strong>Date:</strong> {formatDate(item.date)}</div>
            <div>
              <strong>Posted by:</strong> {item.postedBy?.name || 'Student'}
              {item.postedBy?.rollNumber ? ` (${item.postedBy.rollNumber})` : ''}
            </div>
          </div>

          <div className="mb-4">
            <h2 className="text-sm font-semibold text-navy mb-1">Description</h2>
            <p className="text-sm text-gray-800 whitespace-pre-line">{item.description}</p>
          </div>

          {canManage && (
            <div className="flex flex-wrap gap-2 pt-4 border-t border-gray-200">
              <Link to={`/items/${item._id}/edit`} className="btn-outline">Edit Post</Link>
              {item.status !== 'handed_over' && (
                <button type="button" onClick={handleItemHandover} className="btn-navy">Mark as Handed Over</button>
              )}
              <button type="button" onClick={handleDelete} className="btn-red">Delete Post</button>
            </div>
          )}
        </div>
      </div>

      {isLost && item.status === 'open' && !isOwner && (
        <div className="bg-white border border-gray-300 rounded p-5">
          <h2 className="text-base font-bold text-navy mb-1">Did you find this item?</h2>
          <p className="text-sm text-gray-700 mb-3">
            Post it as a found item with the same category and location. The owner will get an in-app match alert.
          </p>
          <Link
            to={`/post?type=found&category=${encodeURIComponent(item.category)}&location=${encodeURIComponent(item.location)}`}
            className="btn-navy"
          >
            Post as Found Item
          </Link>
        </div>
      )}

      {!isLost && !canManage && (
        <div className="bg-white border border-gray-300 rounded p-6">
          <h2 className="text-lg font-bold text-navy mb-2">Claim This Item</h2>
          {myClaim ? (
            <div className="bg-gray-50 border border-gray-300 rounded p-4 text-sm space-y-1">
              <div><strong>Your claim status:</strong> <span className="capitalize font-medium">{myClaim.status.replace('_', ' ')}</span></div>
              <div><strong>Verification question:</strong> {item.verificationQuestion}</div>
              <div><strong>Your private answer:</strong> {myClaim.answer}</div>
              {myClaim.status === 'approved' && (
                <p className="text-green-800 pt-2">
                  Approved! Check your <Link to="/profile" className="underline font-medium">Profile</Link> for the finder&apos;s contact details.
                </p>
              )}
            </div>
          ) : item.status !== 'open' ? (
            <p className="text-sm text-gray-700">This item is no longer open for claims ({statusLabel(item.status)}).</p>
          ) : !user ? (
            <p className="text-sm text-gray-700">
              <Link to="/login" className="text-navy font-medium underline">Log in</Link> to answer the verification question and claim this item.
            </p>
          ) : (
            <form onSubmit={handleClaimSubmit} className="space-y-3">
              <div className="bg-gray-50 border border-gray-200 rounded p-3 text-sm">
                <strong>Verification question:</strong> {item.verificationQuestion}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-800 mb-1">Your Answer * (kept private)</label>
                <textarea required rows={3} minLength={2} maxLength={500} value={answer} onChange={(e) => setAnswer(e.target.value)} className="input-field" placeholder="Answer so the finder can verify ownership." />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-800 mb-1">Note (optional)</label>
                <input type="text" maxLength={300} value={note} onChange={(e) => setNote(e.target.value)} className="input-field" placeholder="e.g. Available near AB2 between 1-2 PM" />
              </div>
              <button type="submit" disabled={claimSubmitting} className="btn-navy">{claimSubmitting ? 'Submitting...' : 'Submit Claim'}</button>
            </form>
          )}
        </div>
      )}

      {!isLost && canManage && (
        <div className="bg-white border border-gray-300 rounded p-6">
          <h2 className="text-lg font-bold text-navy mb-1">Claim Requests ({itemClaims.length})</h2>
          <p className="text-xs text-gray-600 mb-4">
            Verification question: <strong>{item.verificationQuestion}</strong> (answers are private to you and the admin)
          </p>
          {itemClaims.length === 0 ? (
            <p className="text-sm text-gray-600">No claims submitted yet.</p>
          ) : (
            <div className="space-y-3">
              {itemClaims.map((claim) => (
                <div key={claim._id} className="border border-gray-300 rounded p-4 text-sm bg-gray-50">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                    <div>
                      <strong>{claim.claimant?.name}</strong>
                      {claim.claimant?.rollNumber && ` (${claim.claimant.rollNumber})`}
                      <div className="text-xs text-gray-600">
                        {claim.claimant?.email}{claim.claimant?.phone ? ` | ${claim.claimant.phone}` : ''}
                      </div>
                    </div>
                    <span className="text-xs font-semibold uppercase px-2 py-0.5 rounded border border-gray-300 bg-white">
                      {claim.status.replace('_', ' ')}
                    </span>
                  </div>
                  <div className="mb-1"><strong>Answer:</strong> {claim.answer}</div>
                  {claim.note && <div className="mb-2 text-gray-700"><strong>Note:</strong> {claim.note}</div>}
                  {claim.status === 'pending' && (
                    <div className="flex gap-2 mt-3">
                      <button type="button" onClick={() => handleDecision(claim._id, 'approved')} className="btn-navy text-xs py-1.5">Approve</button>
                      <button type="button" onClick={() => handleDecision(claim._id, 'rejected')} className="btn-red text-xs py-1.5">Reject</button>
                    </div>
                  )}
                  {claim.status === 'approved' && (
                    <div className="mt-3">
                      <button type="button" onClick={() => handleClaimHandover(claim._id)} className="btn-navy text-xs py-1.5">Mark Item Handed Over</button>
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
