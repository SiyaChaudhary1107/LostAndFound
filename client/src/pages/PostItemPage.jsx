import React, { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { apiRequest } from '../api';
import { CATEGORIES, LOCATIONS, todayISO } from '../constants';
import { compressImage } from '../utils/imageCompress';
import { useAuth } from '../context/AuthContext';

export default function PostItemPage() {
  const [searchParams] = useSearchParams();
  const initialType = searchParams.get('type') === 'found' ? 'found' : 'lost';
  const navigate = useNavigate();
  const { refreshUnreadCount } = useAuth();

  const [form, setForm] = useState({
    type: initialType,
    title: '',
    category: searchParams.get('category') || CATEGORIES[0],
    location: searchParams.get('location') || LOCATIONS[0],
    date: todayISO(),
    description: '',
    verificationQuestion: '',
  });
  const [photo, setPhoto] = useState('');
  const [thumbnail, setThumbnail] = useState('');
  const [photoInfo, setPhotoInfo] = useState('');
  const [compressing, setCompressing] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  function updateField(e) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  }

  async function handlePhotoChange(e) {
    const file = e.target.files?.[0];
    setError('');
    if (!file) {
      setPhoto('');
      setThumbnail('');
      setPhotoInfo('');
      return;
    }

    setCompressing(true);
    try {
      const result = await compressImage(file);
      setPhoto(result.photo);
      setThumbnail(result.thumbnail);
      setPhotoInfo(`Photo compressed to ${result.sizeKB} KB`);
    } catch (err) {
      setError(err.message);
      setPhoto('');
      setThumbnail('');
      setPhotoInfo('');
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
      const data = await apiRequest('/api/items', {
        method: 'POST',
        body: JSON.stringify({ ...form, photo, thumbnail }),
      });
      refreshUnreadCount();
      navigate(`/items/${data.item._id}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <div className="bg-white border border-gray-300 rounded p-6">
        <h1 className="text-xl font-bold text-navy mb-1">Post an Item</h1>
        <p className="text-sm text-gray-600 mb-5">
          Fill in clear details so the right person can find it.
        </p>

        {error && (
          <div className="bg-red-50 border border-red-200 text-campusRed text-sm p-3 rounded mb-4">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-800 mb-1">Type *</label>
            <div className="flex gap-3">
              <label className="flex items-center gap-2 border border-gray-300 rounded px-3 py-2 text-sm cursor-pointer">
                <input
                  type="radio"
                  name="type"
                  value="lost"
                  checked={form.type === 'lost'}
                  onChange={updateField}
                />
                I lost something
              </label>
              <label className="flex items-center gap-2 border border-gray-300 rounded px-3 py-2 text-sm cursor-pointer">
                <input
                  type="radio"
                  name="type"
                  value="found"
                  checked={form.type === 'found'}
                  onChange={updateField}
                />
                I found something
              </label>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-800 mb-1">Title *</label>
            <input
              name="title"
              type="text"
              required
              minLength={3}
              maxLength={100}
              value={form.title}
              onChange={updateField}
              className="input-field"
              placeholder="e.g. Black Casio Calculator or ABES ID Card"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-800 mb-1">Category *</label>
              <select name="category" value={form.category} onChange={updateField} className="input-field">
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-800 mb-1">Location *</label>
              <select name="location" value={form.location} onChange={updateField} className="input-field">
                {LOCATIONS.map((loc) => (
                  <option key={loc} value={loc}>{loc}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-800 mb-1">Date *</label>
              <input name="date" type="date" required value={form.date} onChange={updateField} className="input-field" />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-800 mb-1">Description *</label>
            <textarea
              name="description"
              required
              rows={4}
              minLength={5}
              maxLength={1000}
              value={form.description}
              onChange={updateField}
              className="input-field"
              placeholder="Describe color, brand, or where exactly it was lost/found."
            />
          </div>

          {form.type === 'found' && (
            <div className="bg-gray-50 border border-gray-300 rounded p-4">
              <label className="block text-sm font-medium text-navy mb-1">Verification Question *</label>
              <p className="text-xs text-gray-600 mb-2">
                Ask something only the real owner knows. Their answer stays private.
              </p>
              <input
                name="verificationQuestion"
                type="text"
                required
                minLength={5}
                maxLength={250}
                value={form.verificationQuestion}
                onChange={updateField}
                className="input-field"
                placeholder="e.g. What sticker is on the back?"
              />
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-800 mb-1">
              Photo (optional, auto-compressed under 500 KB)
            </label>
            <input
              type="file"
              accept="image/*"
              onChange={handlePhotoChange}
              className="block w-full text-sm text-gray-700 file:mr-3 file:py-1.5 file:px-3 file:border file:border-gray-300 file:rounded file:bg-gray-50 file:text-sm file:font-medium hover:file:bg-gray-100"
            />
            {compressing && <p className="text-xs text-gray-600 mt-1">Compressing image...</p>}
            {photoInfo && <p className="text-xs text-green-700 mt-1">{photoInfo}</p>}
            {thumbnail && (
              <div className="mt-2">
                <img src={thumbnail} alt="Preview" className="h-32 border border-gray-300 rounded object-cover" />
              </div>
            )}
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="submit"
              disabled={submitting || compressing}
              className={form.type === 'lost' ? 'btn-red' : 'btn-navy'}
            >
              {submitting ? 'Posting...' : 'Submit Post'}
            </button>
            <button type="button" onClick={() => navigate(-1)} className="btn-outline">
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
