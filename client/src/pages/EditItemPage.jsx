import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { apiRequest } from '../api';
import { CATEGORIES, LOCATIONS } from '../constants';
import { compressImage } from '../utils/imageCompress';
import { useAuth } from '../context/AuthContext';

export default function EditItemPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [form, setForm] = useState(null);
  const [newPhoto, setNewPhoto] = useState('');
  const [newThumbnail, setNewThumbnail] = useState('');
  const [removePhoto, setRemovePhoto] = useState(false);
  const [photoInfo, setPhotoInfo] = useState('');
  const [compressing, setCompressing] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function loadItem() {
      try {
        const data = await apiRequest(`/api/items/${id}`);
        const item = data.item;
        const canEdit = user && (user.role === 'admin' || user._id === item.postedBy?._id);
        if (!canEdit) {
          setError('You are not allowed to edit this post.');
          setLoading(false);
          return;
        }
        setForm({
          type: item.type,
          title: item.title,
          category: item.category,
          location: item.location,
          date: item.date,
          description: item.description,
          verificationQuestion: item.verificationQuestion || '',
          existingThumbnail: item.thumbnail || '',
          hasPhoto: item.hasPhoto,
        });
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    loadItem();
  }, [id, user]);

  function updateField(e) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  }

  async function handlePhotoChange(e) {
    const file = e.target.files?.[0];
    setError('');
    if (!file) {
      setNewPhoto('');
      setNewThumbnail('');
      setPhotoInfo('');
      return;
    }

    setCompressing(true);
    try {
      const result = await compressImage(file);
      setNewPhoto(result.photo);
      setNewThumbnail(result.thumbnail);
      setRemovePhoto(false);
      setPhotoInfo(`New photo compressed to ${result.sizeKB} KB`);
    } catch (err) {
      setError(err.message);
      e.target.value = '';
    } finally {
      setCompressing(false);
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const payload = {
        type: form.type,
        title: form.title,
        category: form.category,
        location: form.location,
        date: form.date,
        description: form.description,
        verificationQuestion: form.verificationQuestion,
        removePhoto,
      };
      if (newPhoto) {
        payload.photo = newPhoto;
        payload.thumbnail = newThumbnail;
      }
      await apiRequest(`/api/items/${id}`, {
        method: 'PUT',
        body: JSON.stringify(payload),
      });
      navigate(`/items/${id}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) return <div className="max-w-2xl mx-auto px-4 py-8 text-sm text-gray-600">Loading...</div>;
  if (!form) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-8">
        <div className="bg-red-50 border border-red-200 text-campusRed text-sm p-4 rounded">{error || 'Item not found.'}</div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <div className="bg-white border border-gray-300 rounded p-6">
        <h1 className="text-xl font-bold text-navy mb-4">Edit {form.type === 'lost' ? 'Lost' : 'Found'} Item</h1>
        {error && <div className="bg-red-50 border border-red-200 text-campusRed text-sm p-3 rounded mb-4">{error}</div>}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-800 mb-1">Title *</label>
            <input name="title" type="text" required minLength={3} maxLength={100} value={form.title} onChange={updateField} className="input-field" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-800 mb-1">Category *</label>
              <select name="category" value={form.category} onChange={updateField} className="input-field">
                {CATEGORIES.map((cat) => <option key={cat} value={cat}>{cat}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-800 mb-1">Location *</label>
              <select name="location" value={form.location} onChange={updateField} className="input-field">
                {LOCATIONS.map((loc) => <option key={loc} value={loc}>{loc}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-800 mb-1">Date *</label>
              <input name="date" type="date" required value={form.date} onChange={updateField} className="input-field" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-800 mb-1">Description *</label>
            <textarea name="description" required rows={4} minLength={5} maxLength={1000} value={form.description} onChange={updateField} className="input-field" />
          </div>
          {form.type === 'found' && (
            <div>
              <label className="block text-sm font-medium text-gray-800 mb-1">Verification Question *</label>
              <input name="verificationQuestion" type="text" required minLength={5} maxLength={250} value={form.verificationQuestion} onChange={updateField} className="input-field" />
            </div>
          )}
          <div>
            <label className="block text-sm font-medium text-gray-800 mb-1">Replace Photo (optional)</label>
            <input type="file" accept="image/*" onChange={handlePhotoChange} className="block w-full text-sm text-gray-700" />
            {compressing && <p className="text-xs text-gray-600 mt-1">Compressing image...</p>}
            {photoInfo && <p className="text-xs text-green-700 mt-1">{photoInfo}</p>}
            {(newThumbnail || (!removePhoto && form.existingThumbnail)) && (
              <div className="mt-2 flex items-start gap-3">
                <img src={newThumbnail || form.existingThumbnail} alt="Preview" className="h-28 border border-gray-300 rounded object-cover" />
                {!newThumbnail && form.hasPhoto && (
                  <button type="button" onClick={() => setRemovePhoto(true)} className="btn-outline text-xs">Remove Photo</button>
                )}
              </div>
            )}
          </div>
          <div className="flex gap-3 pt-2">
            <button type="submit" disabled={submitting || compressing} className="btn-navy">{submitting ? 'Saving...' : 'Save Changes'}</button>
            <button type="button" onClick={() => navigate(`/items/${id}`)} className="btn-outline">Cancel</button>
          </div>
        </form>
      </div>
    </div>
  );
}
