import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { apiRequest } from '../api';
import { CATEGORIES, LOCATIONS } from '../constants';
import ItemCard from '../components/ItemCard';

export default function ItemsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [q, setQ] = useState(searchParams.get('q') || '');
  const [type, setType] = useState(searchParams.get('type') || '');
  const [category, setCategory] = useState(searchParams.get('category') || '');
  const [location, setLocation] = useState(searchParams.get('location') || '');
  const [date, setDate] = useState(searchParams.get('date') || '');
  const page = Number(searchParams.get('page')) || 1;

  // Keep local filter inputs synced when URL changes (e.g. searching from Home)
  useEffect(() => {
    setQ(searchParams.get('q') || '');
    setType(searchParams.get('type') || '');
    setCategory(searchParams.get('category') || '');
    setLocation(searchParams.get('location') || '');
    setDate(searchParams.get('date') || '');
  }, [searchParams]);

  useEffect(() => {
    async function loadItems() {
      setLoading(true);
      setError('');
      try {
        const params = new URLSearchParams(searchParams);
        if (!params.get('limit')) params.set('limit', '12');
        const data = await apiRequest(`/api/items?${params.toString()}`);
        setItems(data.items || []);
        setTotal(data.total || 0);
        setTotalPages(data.totalPages || 1);
      } catch (err) {
        setError(err.message || 'Could not load items.');
      } finally {
        setLoading(false);
      }
    }
    loadItems();
  }, [searchParams]);

  function applyFilters(e) {
    e.preventDefault();
    const params = new URLSearchParams();
    if (q.trim()) params.set('q', q.trim());
    if (type) params.set('type', type);
    if (category) params.set('category', category);
    if (location) params.set('location', location);
    if (date) params.set('date', date);
    params.set('page', '1');
    setSearchParams(params);
  }

  function clearFilters() {
    setQ('');
    setType('');
    setCategory('');
    setLocation('');
    setDate('');
    setSearchParams({});
  }

  function goToPage(nextPage) {
    const params = new URLSearchParams(searchParams);
    params.set('page', String(nextPage));
    setSearchParams(params);
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <h1 className="text-xl font-bold text-navy mb-4">Browse Lost &amp; Found Items</h1>

      {/* Search & Filter form */}
      <form
        onSubmit={applyFilters}
        className="bg-white border border-gray-200 border-t-4 border-t-navy rounded-md shadow-sm p-4 mb-6"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <input
            type="text"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Keyword..."
            className="input-field"
          />

          <select
            value={type}
            onChange={(e) => setType(e.target.value)}
            className="input-field"
            aria-label="Filter by lost or found"
          >
            <option value="">Lost &amp; Found</option>
            <option value="lost">Lost only</option>
            <option value="found">Found only</option>
          </select>

          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="input-field"
            aria-label="Filter by category"
          >
            <option value="">All Categories</option>
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>

          <select
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            className="input-field"
            aria-label="Filter by location"
          >
            <option value="">All Locations</option>
            {LOCATIONS.map((loc) => (
              <option key={loc} value={loc}>
                {loc}
              </option>
            ))}
          </select>

          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="input-field"
            aria-label="Filter by date"
          />
        </div>

        <div className="flex flex-wrap gap-2 mt-3">
          <button type="submit" className="btn-navy">
            Apply Filters
          </button>
          <button type="button" onClick={clearFilters} className="btn-outline">
            Clear
          </button>
          <span className="self-center ml-auto text-xs text-gray-600">
            {total} {total === 1 ? 'item' : 'items'} found
          </span>
        </div>
      </form>

      {loading && <p className="text-sm text-gray-600">Loading items...</p>}
      {error && (
        <div className="bg-red-50 border border-red-200 text-campusRed text-sm p-3 rounded mb-4">
          {error}
        </div>
      )}

      {!loading && !error && items.length === 0 && (
        <div className="bg-white border border-gray-300 rounded p-6 text-sm text-gray-600">
          No items match your filters.
        </div>
      )}

      {!loading && !error && items.length > 0 && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {items.map((item) => (
              <ItemCard key={item._id} item={item} />
            ))}
          </div>

          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-3 mt-6">
              <button
                type="button"
                className="btn-outline"
                disabled={page <= 1}
                onClick={() => goToPage(page - 1)}
              >
                Previous
              </button>
              <span className="text-sm text-gray-700">
                Page {page} of {totalPages}
              </span>
              <button
                type="button"
                className="btn-outline"
                disabled={page >= totalPages}
                onClick={() => goToPage(page + 1)}
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
