import React from 'react';
import { Link } from 'react-router-dom';
import { Calendar, MapPin, Package } from 'lucide-react';
import { formatDate } from '../constants';
import { TypeBadge } from './StatusBadge';

export default function ItemCard({ item }) {
  return (
    <Link
      to={`/items/${item._id}`}
      className="group card flex flex-col overflow-hidden hover:shadow-md hover:border-navy/40 transition-all duration-200"
    >
      {/* Same-size 4:3 photo frame with neat placeholder */}
      <div className="relative aspect-[4/3] bg-gray-100 border-b border-gray-200 overflow-hidden flex items-center justify-center">
        {item.thumbnail ? (
          <img
            src={item.thumbnail}
            alt={item.title}
            className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-200"
            loading="lazy"
          />
        ) : (
          <div className="flex flex-col items-center justify-center gap-1.5 text-gray-400">
            <Package className="w-8 h-8 stroke-[1.5]" />
            <span className="text-xs font-medium text-gray-500">
              {item.hasPhoto ? 'Open to view photo' : 'No photo'}
            </span>
          </div>
        )}

        <div className="absolute top-2.5 left-2.5">
          <TypeBadge type={item.type} overlay />
        </div>
      </div>

      {/* Card body with bottom-anchored metadata */}
      <div className="p-4 flex flex-col flex-1">
        <h3 className="text-sm font-semibold text-gray-900 leading-snug line-clamp-2 group-hover:text-navy transition-colors mb-3">
          {item.title}
        </h3>

        <div className="mt-auto pt-3 border-t border-gray-100 space-y-1.5 text-xs text-gray-600">
          <div className="flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-gray-400 shrink-0" />
            <span className="truncate font-medium text-gray-700">{item.location}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5 text-gray-400 shrink-0" />
            <span>{formatDate(item.date)}</span>
          </div>
        </div>
      </div>
    </Link>
  );
}
