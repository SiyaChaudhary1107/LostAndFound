import React from 'react';
import { Link } from 'react-router-dom';
import { formatDate, statusLabel } from '../constants';

export default function ItemCard({ item }) {
  const isLost = item.type === 'lost';

  return (
    <Link
      to={`/items/${item._id}`}
      className="group flex flex-col bg-white border border-gray-200 rounded-md overflow-hidden shadow-sm hover:shadow hover:border-navy transition-all"
    >
      {/* Thumbnail only on list cards (full photo loads on item details page) */}
      <div className="relative h-44 bg-gray-100 border-b border-gray-200 flex items-center justify-center overflow-hidden">
        {item.thumbnail ? (
          <img
            src={item.thumbnail}
            alt={item.title}
            className="w-full h-full object-cover"
            loading="lazy"
          />
        ) : (
          <span className="text-xs text-gray-500">
            {item.hasPhoto ? 'Open to view photo' : 'No photo attached'}
          </span>
        )}
        <span
          className={`absolute top-2.5 left-2.5 text-[11px] font-bold px-2 py-0.5 rounded uppercase tracking-wide ${
            isLost ? 'bg-campusRed text-white' : 'bg-navy text-white'
          }`}
        >
          {isLost ? 'Lost' : 'Found'}
        </span>
      </div>

      <div className="p-4 flex flex-col flex-1">
        <div className="flex items-start justify-between gap-2 mb-2">
          <h3 className="font-semibold text-gray-900 text-sm leading-snug line-clamp-2 group-hover:text-navy">
            {item.title}
          </h3>
          <span
            className={`shrink-0 text-[11px] font-medium px-2 py-0.5 rounded border ${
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

        <div className="text-xs text-gray-600 space-y-1 mt-auto pt-2 border-t border-gray-100">
          <div className="flex justify-between gap-2">
            <span className="text-gray-500">Category</span>
            <span className="font-medium text-gray-800">{item.category}</span>
          </div>
          <div className="flex justify-between gap-2">
            <span className="text-gray-500">Location</span>
            <span className="font-medium text-gray-800">{item.location}</span>
          </div>
          <div className="flex justify-between gap-2">
            <span className="text-gray-500">Date</span>
            <span className="font-medium text-gray-800">{formatDate(item.date)}</span>
          </div>
        </div>
      </div>
    </Link>
  );
}
