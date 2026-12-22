import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AlertCircle, ChevronDown, ChevronUp, Inbox, Search, SlidersHorizontal, X } from 'lucide-react';
import { apiRequest } from '../api';
import { CATEGORIES, LOCATIONS } from '../constants';
import ItemCard from '../components/ItemCard';
import { ItemGridSkeleton } from '../components/SkeletonCard';

export default function ItemsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const [q, setQ] = useState(searchParams.get('q') || '');
  const [type, setType] = useState(searchParams.get('type') || '');
  const [category, setCategory] = useState(searchParams.get('category') || '');
  const [location, setLocation] = useState(searchParams.get('location') || '');
  const [date, setDate] = useState(searchParams.get('date') || '');
  const page = Number(searchParams.get('page')) || 1;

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

  const activeFilterCount = [q, type, category, location, date].filter(Boolean).length;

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
    setMobileFiltersOpen(false);
  }

  function clearFilters() {
    setQ('');
    setType('');
    setCategory('');
    setLocation('');
    setDate('');
    setSearchParams({});
    setMobileFiltersOpen(false);
  }

  function goToPage(nextPage) {
    const params = new URLSearchParams(searchParams);
    params.set('page', String(nextPage));
    setSearchParams(params);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      {/* Page header */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-navy tracking-tight">Browse Items</h1>
          <p className="text-xs text-gray-500 mt-0.5">
            {loading ? 'Searching...' : `${total} ${total === 1 ? 'item' : 'items'} found`}
          </p>
        </div>

        {/* Mobile collapsible filters button */}
        <button
          type="button"
          onClick={() => setMobileFiltersOpen((prev) => !prev)}
          className="lg:hidden btn-outline py-2 px-3.5 text-xs"
          aria-expanded={mobileFiltersOpen}
        >
          <SlidersHorizontal className="w-4 h-4 text-navy" />
          <span>Filters{activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}</span>
          {mobileFiltersOpen ? (
            <ChevronUp className="w-4 h-4" />
          ) : (
            <ChevronDown className="w-4 h-4" />
          )}
        </button>
      </div>

      <div className="flex flex-col lg:flex-row gap-6 items-start">
        {/* Side filter panel (always visible on lg+, collapsible on mobile) */}
        <aside
          className={`w-full lg:w-64 shrink-0 ${
            mobileFiltersOpen ? 'block' : 'hidden lg:block'
          }`}
        >
          <form onSubmit={applyFilters} className="card border-t-4 border-t-navy p-5 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-gray-100">
              <div className="flex items-center gap-2 text-sm font-semibold text-navy">
                <SlidersHorizontal className="w-4 h-4" />
                Filters
              </div>
              {activeFilterCount > 0 && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="inline-flex items-center gap-1 text-xs font-medium text-campusRed hover:underline"
                >
                  <X className="w-3.5 h-3.5" />
                  Clear
                </button>
              )}
            </div>

            <div>
              <label className="label-text text-xs">Keyword</label>
              <div className="relative">
                <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder="Title or description"
                  className="input-field pl-9 py-2"
                />
              </div>
            </div>

            <div>
              <label className="label-text text-xs">Type</label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value)}
                className="input-field py-2"
              >
                <option value="">Lost &amp; Found</option>
                <option value="lost">Lost only</option>
                <option value="found">Found only</option>
              </select>
            </div>

            <div>
              <label className="label-text text-xs">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="input-field py-2"
              >
                <option value="">All Categories</option>
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="label-text text-xs">Location</label>
              <select
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="input-field py-2"
              >
                <option value="">All Locations</option>
                {LOCATIONS.map((loc) => (
                  <option key={loc} value={loc}>
                    {loc}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="label-text text-xs">Exact Date</label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="input-field py-2"
              />
            </div>

            <div className="pt-1 space-y-2">
              <button type="submit" className="btn-navy w-full py-2">
                Apply Filters
              </button>
              <button
                type="button"
                onClick={clearFilters}
                className="btn-outline w-full py-2 text-xs"
              >
                Reset all
              </button>
            </div>
          </form>
        </aside>

        {/* Results area */}
        <div className="flex-1 w-full min-w-0">
          {error && (
            <div className="alert-error mb-4">
              <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {loading && (
            <ItemGridSkeleton
              count={8}
              cols="grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
            />
          )}

          {!loading && !error && items.length === 0 && (
            <div className="card p-10 text-center">
              <Inbox className="w-10 h-10 text-gray-400 mx-auto mb-3 stroke-[1.5]" />
              <h3 className="text-sm font-semibold text-gray-900 mb-1">
                No matching items found
              </h3>
              <p className="text-xs text-gray-500 mb-4">
                Try removing a filter or searching with a shorter keyword.
              </p>
              <button type="button" onClick={clearFilters} className="btn-outline text-xs py-2">
                Clear filters
              </button>
            </div>
          )}

          {!loading && !error && items.length > 0 && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                {items.map((item) => (
                  <ItemCard key={item._id} item={item} />
                ))}
              </div>

              {totalPages > 1 && (
                <div className="flex items-center justify-center gap-3 mt-8">
                  <button
                    type="button"
                    className="btn-outline py-2 px-4 text-xs"
                    disabled={page <= 1}
                    onClick={() => goToPage(page - 1)}
                  >
                    Previous
                  </button>
                  <span className="text-xs font-medium text-gray-600">
                    Page {page} of {totalPages}
                  </span>
                  <button
                    type="button"
                    className="btn-outline py-2 px-4 text-xs"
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
      </div>
    </div>
  );
}
