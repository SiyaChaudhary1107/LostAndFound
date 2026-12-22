import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { apiRequest } from '../api';
import ItemCard from '../components/ItemCard';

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

  useEffect(() => {
    async function loadRecent() {
      try {
        const data = await apiRequest('/api/items?limit=6');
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
    <div className="max-w-6xl mx-auto px-4 py-8">
      {/* Campus search box */}
      <section className="bg-white border border-gray-200 border-t-4 border-t-navy rounded-md shadow-sm p-6 sm:p-7 mb-8">
        <div className="max-w-3xl">
          <h1 className="text-2xl sm:text-[26px] font-bold text-navy tracking-tight mb-1">
            ABES Lost &amp; Found Portal
          </h1>
          <p className="text-sm text-gray-600 mb-5">
            Lost your ID card? Check here first.
          </p>

          <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-2.5 mb-4">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by item name, place, or description..."
              className="input-field flex-1 py-2.5"
              aria-label="Search items"
            />
            <button type="submit" className="btn-navy py-2.5 sm:w-32">
              Search
            </button>
          </form>

          <div className="flex flex-wrap items-center gap-3 mb-4">
            <Link to="/post?type=lost" className="btn-red px-5 py-2.5">
              I lost something
            </Link>
            <Link to="/post?type=found" className="btn-navy px-5 py-2.5">
              I found something
            </Link>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 pt-3 border-t border-gray-100">
            <span className="text-xs text-gray-500 mr-1">Quick filter:</span>
            {QUICK_CATEGORIES.map((cat) => (
              <Link
                key={cat}
                to={`/items?category=${encodeURIComponent(cat)}`}
                className="text-xs px-2.5 py-1 rounded border border-gray-300 bg-gray-50 text-gray-700 hover:border-navy hover:text-navy transition-colors"
              >
                {cat}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Recent items grid */}
      <section>
        <div className="flex items-end justify-between border-b border-gray-300 pb-2.5 mb-5">
          <div>
            <h2 className="text-lg font-bold text-navy">Recent Items</h2>
            <p className="text-xs text-gray-500">Latest lost and found posts on campus</p>
          </div>
          <Link
            to="/items"
            className="text-sm text-navy font-medium hover:underline whitespace-nowrap"
          >
            View all items &rarr;
          </Link>
        </div>

        {loading && <p className="text-sm text-gray-600">Loading recent items...</p>}
        {error && (
          <div className="bg-red-50 border border-red-200 text-campusRed text-sm p-3 rounded">
            {error}
          </div>
        )}

        {!loading && !error && recentItems.length === 0 && (
          <div className="bg-white border border-gray-200 rounded-md p-6 text-sm text-gray-600">
            No items have been posted yet.
          </div>
        )}

        {!loading && !error && recentItems.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {recentItems.map((item) => (
              <ItemCard key={item._id} item={item} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
