import React, { useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { AlertCircle, CheckCircle2, ShieldCheck, Upload, X } from 'lucide-react';
import { apiRequest } from '../api';
import { CATEGORIES, LOCATIONS, todayISO } from '../constants';
import { compressImage } from '../utils/imageCompress';
import { useAuth } from '../context/AuthContext';

export default function PostItemPage() {
  const [searchParams] = useSearchParams();
  const initialType = searchParams.get('type') === 'found' ? 'found' : 'lost';
  const navigate = useNavigate();
  const { refreshUnreadCount } = useAuth();
  const fileInputRef = useRef(null);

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
      clearPhoto();
      return;
    }

    setCompressing(true);
    try {
      const result = await compressImage(file);
      setPhoto(result.photo);
      setThumbnail(result.thumbnail);
      setPhotoInfo(`Compressed to ${result.sizeKB} KB`);
    } catch (err) {
      setError(err.message);
      clearPhoto();
    } finally {
      setCompressing(false);
    }
  }

  function clearPhoto() {
    setPhoto('');
    setThumbnail('');
    setPhotoInfo('');
    if (fileInputRef.current) fileInputRef.current.value = '';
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
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8">
      <div className="card border-t-4 border-t-navy p-6 sm:p-8">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-navy tracking-tight">Post an Item</h1>
          <p className="text-sm text-gray-500 mt-1">
            Share clear details so the owner or finder can recognize it quickly.
          </p>
        </div>

        {error && (
          <div className="alert-error mb-5">
            <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Lost / Found segmented selector */}
          <div>
            <span className="label-text">What are you reporting? *</span>
            <div className="grid grid-cols-2 gap-3">
              <label
                className={`flex items-center justify-center gap-2 border rounded-lg px-4 py-2.5 text-sm font-medium cursor-pointer transition-colors ${
                  form.type === 'lost'
                    ? 'border-campusRed bg-red-50 text-campusRed'
                    : 'border-gray-200 bg-white text-gray-700 hover:bg-gray-50'
                }`}
              >
                <input
                  type="radio"
                  name="type"
                  value="lost"
                  checked={form.type === 'lost'}
                  onChange={updateField}
                  className="sr-only"
                />
                I lost something
              </label>
              <label
                className={`flex items-center justify-center gap-2 border rounded-lg px-4 py-2.5 text-sm font-medium cursor-pointer transition-colors ${
                  form.type === 'found'
                    ? 'border-green-700 bg-green-50 text-green-800'
                    : 'border-gray-200 bg-white text-gray-700 hover:bg-gray-50'
                }`}
              >
                <input
                  type="radio"
                  name="type"
                  value="found"
                  checked={form.type === 'found'}
                  onChange={updateField}
                  className="sr-only"
                />
                I found something
              </label>
            </div>
          </div>

          <div>
            <label className="label-text" htmlFor="post-title">
              Title *
            </label>
            <input
              id="post-title"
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

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div>
              <label className="label-text" htmlFor="post-category">
                Category *
              </label>
              <select
                id="post-category"
                name="category"
                value={form.category}
                onChange={updateField}
                className="input-field"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="label-text" htmlFor="post-location">
                Location *
              </label>
              <select
                id="post-location"
                name="location"
                value={form.location}
                onChange={updateField}
                className="input-field"
              >
                {LOCATIONS.map((loc) => (
                  <option key={loc} value={loc}>
                    {loc}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="label-text" htmlFor="post-date">
                Date *
              </label>
              <input
                id="post-date"
                name="date"
                type="date"
                required
                value={form.date}
                onChange={updateField}
                className="input-field"
              />
            </div>
          </div>

          <div>
            <label className="label-text" htmlFor="post-description">
              Description *
            </label>
            <textarea
              id="post-description"
              name="description"
              required
              rows={4}
              minLength={5}
              maxLength={1000}
              value={form.description}
              onChange={updateField}
              className="input-field"
              placeholder="Describe color, brand, or where it was lost/found. Avoid sharing sensitive numbers."
            />
          </div>

          {form.type === 'found' && (
            <div className="bg-blue-50/70 border border-blue-200 rounded-lg p-4 space-y-2">
              <label className="flex items-center gap-1.5 text-sm font-semibold text-navy" htmlFor="post-vq">
                <ShieldCheck className="w-4 h-4" />
                Verification Question *
              </label>
              <p className="text-xs text-gray-600">
                Ask something only the real owner knows. Their answer stays private and is shown only to you and the admin.
              </p>
              <input
                id="post-vq"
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

          {/* Styled photo upload box */}
          <div>
            <label className="label-text">
              Photo (optional, auto-compressed under 500 KB)
            </label>
            <input
              ref={fileInputRef}
              id="post-photo"
              type="file"
              accept="image/*"
              onChange={handlePhotoChange}
              className="hidden"
            />

            {!thumbnail ? (
              <label
                htmlFor="post-photo"
                className="flex flex-col items-center justify-center gap-2 border-2 border-dashed border-gray-300 rounded-lg p-6 text-center cursor-pointer bg-gray-50 hover:border-navy hover:bg-white transition-colors"
              >
                <Upload className="w-6 h-6 text-gray-400" />
                <div className="text-sm font-medium text-gray-700">
                  {compressing ? 'Compressing photo...' : 'Click to upload a photo'}
                </div>
                <div className="text-xs text-gray-400">JPG, PNG, or WebP</div>
              </label>
            ) : (
              <div className="flex items-center gap-4 border border-gray-200 rounded-lg p-3 bg-gray-50">
                <img
                  src={thumbnail}
                  alt="Preview"
                  className="w-24 h-20 object-cover rounded-md border border-gray-200 bg-white"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5 text-xs font-medium text-green-800">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>{photoInfo}</span>
                  </div>
                  <div className="flex gap-3 mt-2">
                    <label
                      htmlFor="post-photo"
                      className="text-xs font-medium text-navy hover:underline cursor-pointer"
                    >
                      Change photo
                    </label>
                    <button
                      type="button"
                      onClick={clearPhoto}
                      className="inline-flex items-center gap-1 text-xs font-medium text-campusRed hover:underline"
                    >
                      <X className="w-3.5 h-3.5" />
                      Remove
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="flex flex-wrap gap-3 pt-2 border-t border-gray-100">
            <button
              type="submit"
              disabled={submitting || compressing}
              className="btn-navy sm:px-6"
            >
              {submitting ? 'Submitting...' : 'Submit Post'}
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
