import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowRight, Inbox, Search } from 'lucide-react';
import { apiRequest } from '../api';
import { useAuth } from '../context/AuthContext';
import ItemCard from '../components/ItemCard';
import { ItemGridSkeleton } from '../components/SkeletonCard';

const QUICK_CATEGORIES = [
  'ID Card',
  'Electronics',
  'Books & Notes',
  'Wallet & Keys',
  'Bottle & Lunchbox',
];

export default function HomePage() {
  const [query, setQuery] = useState('');
  const [recentItems, setRecentItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const { startDemo, demoActive } = useAuth();

  useEffect(() => {
    async function loadRecent() {
      try {
        const data = await apiRequest('/api/items?limit=8');
        setRecentItems(data.items || []);
      } catch {
        setError('Could not load recent items right now.');
      } finally {
        setLoading(false);
      }
    }
    loadRecent();
  }, []);

  function handleSearch(e) {
    e.preventDefault();
    const trimmed = query.trim();
    if (trimmed) {
      navigate(`/items?q=${encodeURIComponent(trimmed)}`);
    } else {
      navigate('/items');
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-10">
      {/* Centered clean campus search section */}
      <section className="card border-t-4 border-t-navy px-5 py-8 sm:px-10 sm:py-10">
        <div className="max-w-3xl mx-auto text-center">
          <h1 className="text-2xl sm:text-3xl font-bold text-navy tracking-tight mb-2">
            ABES Lost &amp; Found Portal
          </h1>
          <p className="text-sm sm:text-base text-gray-600 mb-6">
            Lost your ID card? Check here first.
          </p>

          <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-2.5 mb-5">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search item, category, or location..."
                className="input-field pl-10 py-3 text-sm sm:text-[15px]"
                aria-label="Search items"
              />
            </div>
            <button type="submit" className="btn-navy py-3 px-6 sm:w-32">
              Search
            </button>
          </form>

          {/* Primary action buttons */}
          <div className="grid grid-cols-2 sm:inline-flex gap-3 mb-6">
            <Link to="/post?type=lost" className="btn-red sm:px-6 py-2.5">
              I lost something
            </Link>
            <Link to="/post?type=found" className="btn-navy sm:px-6 py-2.5">
              I found something
            </Link>
          </div>

          {/* Stacked quick filter chips */}
          <div className="pt-4 border-t border-gray-100">
            <div className="text-xs font-medium text-gray-500 mb-2">
              Quick browse by category
            </div>
            <div className="flex flex-wrap justify-center gap-2">
              {QUICK_CATEGORIES.map((cat) => (
                <Link
                  key={cat}
                  to={`/items?category=${encodeURIComponent(cat)}`}
                  className="text-xs font-medium px-3 py-1.5 rounded-lg border border-gray-200 bg-gray-50 text-gray-700 hover:border-navy hover:text-navy hover:bg-white transition-colors"
                >
                  {cat}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Recent items section (4 per row on desktop, 1 on mobile) */}
      <section>
        <div className="flex items-end justify-between border-b border-gray-200 pb-3 mb-5">
          <div>
            <h2 className="text-xl font-bold text-navy tracking-tight">Recent Items</h2>
            <p className="text-xs text-gray-500 mt-0.5">Latest posts from across campus</p>
          </div>
          <Link
            to="/items"
            className="inline-flex items-center gap-1 text-sm font-medium text-navy hover:underline whitespace-nowrap"
          >
            View all
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {loading && <ItemGridSkeleton count={4} />}

        {error && (
          <div className="alert-error flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
              <span>{error}</span>
            </div>
            {!demoActive && (
              <button
                type="button"
                onClick={() => {
                  startDemo('admin');
                  window.location.reload();
                }}
                className="btn-navy py-1.5 px-3 text-xs shrink-0"
              >
                Open Demo Mode
              </button>
            )}
          </div>
        )}

        {!loading && !error && recentItems.length === 0 && (
          <div className="card p-10 text-center">
            <Inbox className="w-10 h-10 text-gray-400 mx-auto mb-3 stroke-[1.5]" />
            <h3 className="text-sm font-semibold text-gray-900 mb-1">No items posted yet</h3>
            <p className="text-xs text-gray-500 mb-4">
              Be the first to report a lost or found item on campus.
            </p>
            <Link to="/post" className="btn-navy">
              Post an item
            </Link>
          </div>
        )}

        {!loading && !error && recentItems.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {recentItems.map((item) => (
              <ItemCard key={item._id} item={item} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
