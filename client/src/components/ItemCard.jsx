import React from 'react';
import { Link } from 'react-router-dom';
import { formatDate, statusLabel } from '../constants';

export default function ItemCard({ item }) {
  const isLost = item.type === 'lost';

  return (
    <Link
      to={`/items/${item._id}`}
      className="block bg-white border border-gray-300 rounded overflow-hidden hover:border-navy transition-colors"
    >
      {/* Thumbnail only on list cards (full photo loads on item details page) */}
      <div className="h-40 bg-gray-100 border-b border-gray-200 flex items-center justify-center overflow-hidden">
        {item.thumbnail ? (
          <img
            src={item.thumbnail}
            alt={item.title}
            className="w-full h-full object-cover"
            loading="lazy"
          />
        ) : (
          <span className="text-xs text-gray-500">
            {item.hasPhoto ? 'Photo available on details page' : 'No photo attached'}
          </span>
        )}
      </div>

      <div className="p-3.5">
        <div className="flex items-center justify-between gap-2 mb-2">
          <span
            className={`text-xs font-semibold px-2 py-0.5 rounded uppercase ${
              isLost
                ? 'bg-campusRed text-white'
                : 'bg-navy text-white'
            }`}
          >
            {isLost ? 'Lost' : 'Found'}
          </span>
          <span
            className={`text-xs font-medium px-2 py-0.5 rounded border ${
              item.status === 'handed_over'
                ? 'border-green-700 text-green-800 bg-green-50'
                : item.status === 'claimed'
                ? 'border-amber-700 text-amber-800 bg-amber-50'
                : 'border-gray-300 text-gray-700 bg-gray-50'
            }`}
          >
            {statusLabel(item.status)}
          </span>
        </div>

        <h3 className="font-semibold text-gray-900 text-sm line-clamp-1 mb-1">
          {item.title}
        </h3>

        <div className="text-xs text-gray-600 space-y-0.5">
          <div>Category: {item.category}</div>
          <div>Location: {item.location}</div>
          <div>Date: {formatDate(item.date)}</div>
        </div>
      </div>
    </Link>
  );
}
