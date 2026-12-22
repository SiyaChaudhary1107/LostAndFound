import React, { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { AlertCircle, CheckCircle2, ShieldCheck, Upload, X } from 'lucide-react';
import { apiRequest } from '../api';
import { CATEGORIES, LOCATIONS } from '../constants';
import { compressImage } from '../utils/imageCompress';
import { useAuth } from '../context/AuthContext';

export default function EditItemPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const fileInputRef = useRef(null);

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
      if (fileInputRef.current) fileInputRef.current.value = '';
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

  if (loading) {
    return (
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8">
        <div className="card p-8 space-y-4 animate-pulse">
          <div className="h-6 bg-gray-200 rounded w-1/3" />
          <div className="h-10 bg-gray-200 rounded" />
          <div className="h-10 bg-gray-200 rounded" />
          <div className="h-24 bg-gray-200 rounded" />
        </div>
      </div>
    );
  }

  if (!form) {
    return (
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-10">
        <div className="alert-error">
          <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
          <span>{error || 'Item not found.'}</span>
        </div>
      </div>
    );
  }

  const activePreview = newThumbnail || (!removePhoto ? form.existingThumbnail : '');

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8">
      <div className="card border-t-4 border-t-navy p-6 sm:p-8">
        <h1 className="text-2xl font-bold text-navy tracking-tight mb-6">
          Edit {form.type === 'lost' ? 'Lost' : 'Found'} Item
        </h1>

        {error && (
          <div className="alert-error mb-5">
            <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="label-text" htmlFor="edit-title">
              Title *
            </label>
            <input
              id="edit-title"
              name="title"
              type="text"
              required
              minLength={3}
              maxLength={100}
              value={form.title}
              onChange={updateField}
              className="input-field"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div>
              <label className="label-text" htmlFor="edit-cat">
                Category *
              </label>
              <select
                id="edit-cat"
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
              <label className="label-text" htmlFor="edit-loc">
                Location *
              </label>
              <select
                id="edit-loc"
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
              <label className="label-text" htmlFor="edit-date">
                Date *
              </label>
              <input
                id="edit-date"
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
            <label className="label-text" htmlFor="edit-desc">
              Description *
            </label>
            <textarea
              id="edit-desc"
              name="description"
              required
              rows={4}
              minLength={5}
              maxLength={1000}
              value={form.description}
              onChange={updateField}
              className="input-field"
            />
          </div>

          {form.type === 'found' && (
            <div className="bg-blue-50/70 border border-blue-200 rounded-lg p-4 space-y-2">
              <label className="flex items-center gap-1.5 text-sm font-semibold text-navy" htmlFor="edit-vq">
                <ShieldCheck className="w-4 h-4" />
                Verification Question *
              </label>
              <input
                id="edit-vq"
                name="verificationQuestion"
                type="text"
                required
                minLength={5}
                maxLength={250}
                value={form.verificationQuestion}
                onChange={updateField}
                className="input-field"
              />
            </div>
          )}

          <div>
            <label className="label-text">Photo (optional)</label>
            <input
              ref={fileInputRef}
              id="edit-photo"
              type="file"
              accept="image/*"
              onChange={handlePhotoChange}
              className="hidden"
            />

            {!activePreview ? (
              <label
                htmlFor="edit-photo"
                className="flex flex-col items-center justify-center gap-2 border-2 border-dashed border-gray-300 rounded-lg p-6 text-center cursor-pointer bg-gray-50 hover:border-navy hover:bg-white transition-colors"
              >
                <Upload className="w-6 h-6 text-gray-400" />
                <div className="text-sm font-medium text-gray-700">
                  {compressing ? 'Compressing photo...' : 'Click to upload a photo'}
                </div>
              </label>
            ) : (
              <div className="flex items-center gap-4 border border-gray-200 rounded-lg p-3 bg-gray-50">
                <img
                  src={activePreview}
                  alt="Preview"
                  className="w-24 h-20 object-cover rounded-md border border-gray-200 bg-white"
                />
                <div className="flex-1 min-w-0">
                  {photoInfo && (
                    <div className="flex items-center gap-1.5 text-xs font-medium text-green-800 mb-1">
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                      <span>{photoInfo}</span>
                    </div>
                  )}
                  <div className="flex gap-3">
                    <label
                      htmlFor="edit-photo"
                      className="text-xs font-medium text-navy hover:underline cursor-pointer"
                    >
                      Replace photo
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        setNewPhoto('');
                        setNewThumbnail('');
                        setPhotoInfo('');
                        setRemovePhoto(true);
                        if (fileInputRef.current) fileInputRef.current.value = '';
                      }}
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
            <button type="submit" disabled={submitting || compressing} className="btn-navy sm:px-6">
              {submitting ? 'Saving...' : 'Save Changes'}
            </button>
            <button type="button" onClick={() => navigate(`/items/${id}`)} className="btn-outline">
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
