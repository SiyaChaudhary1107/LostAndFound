import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { apiRequest } from '../api';
import ItemCard from '../components/ItemCard';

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
      } catch (err) {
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
      {/* Simple campus search header */}
      <section className="bg-white border border-gray-300 rounded p-6 mb-8">
        <h1 className="text-2xl font-bold text-navy mb-1">
          ABES Lost &amp; Found Portal
        </h1>
        <p className="text-sm text-gray-700 mb-5">
          Lost your ID card? Check here first.
        </p>

        <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-2 mb-4">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by item name, place, or description..."
            className="input-field flex-1"
            aria-label="Search items"
          />
          <button type="submit" className="btn-navy sm:w-32">
            Search
          </button>
        </form>

        <div className="flex flex-col sm:flex-row gap-3">
          <Link to="/post?type=lost" className="btn-red text-center">
            I lost something
          </Link>
          <Link to="/post?type=found" className="btn-navy text-center">
            I found something
          </Link>
        </div>
      </section>

      {/* Recent items list */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-navy">Recent Items</h2>
          <Link to="/items" className="text-sm text-navy font-medium hover:underline">
            View all items
          </Link>
        </div>

        {loading && <p className="text-sm text-gray-600">Loading recent items...</p>}
        {error && (
          <div className="bg-red-50 border border-red-200 text-campusRed text-sm p-3 rounded">
            {error}
          </div>
        )}

        {!loading && !error && recentItems.length === 0 && (
          <div className="bg-white border border-gray-300 rounded p-6 text-sm text-gray-600">
            No items have been posted yet.
          </div>
        )}

        {!loading && !error && recentItems.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {recentItems.map((item) => (
              <ItemCard key={item._id} item={item} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
