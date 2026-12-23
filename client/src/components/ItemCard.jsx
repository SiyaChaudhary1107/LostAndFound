import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Calendar, MapPin, Package, Tag } from 'lucide-react';
import { formatDate } from '../constants';
import { StatusBadge, TypeBadge } from './StatusBadge';

export default function ItemCard({ item }) {
  return (
    <Link
      to={`/items/${item._id}`}
      className="group card flex flex-col overflow-hidden hover:shadow-md hover:-translate-y-0.5 hover:border-navy/40 transition-all duration-200"
    >
      {/* Large 4:3 photograph with neat fallback */}
      <div className="relative aspect-[4/3] bg-gray-100 border-b border-gray-200 overflow-hidden flex items-center justify-center">
        {item.thumbnail ? (
          <img
            src={item.thumbnail}
            alt={item.title}
            className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
            loading="lazy"
          />
        ) : (
          <div className="flex flex-col items-center justify-center gap-2 text-gray-400">
            <div className="w-12 h-12 rounded-full bg-white border border-gray-200 flex items-center justify-center shadow-sm">
              <Package className="w-6 h-6 stroke-[1.5] text-gray-400" />
            </div>
            <span className="text-xs font-medium text-gray-500">
              {item.hasPhoto ? 'Open to view photo' : 'No photo uploaded'}
            </span>
          </div>
        )}

        <div className="absolute top-3 left-3">
          <TypeBadge type={item.type} overlay />
        </div>
        <div className="absolute top-3 right-3">
          <StatusBadge status={item.status} />
        </div>
      </div>

      {/* Card body */}
      <div className="p-4 flex flex-col flex-1">
        <div className="inline-flex items-center gap-1 text-[11px] font-medium text-navy bg-blue-50 border border-blue-100 px-2 py-0.5 rounded w-fit mb-2">
          <Tag className="w-3 h-3" />
          <span>{item.category}</span>
        </div>

        <h3 className="text-[15px] font-semibold text-gray-900 leading-snug line-clamp-2 group-hover:text-navy transition-colors mb-3">
          {item.title}
        </h3>

        <div className="mt-auto pt-3 border-t border-gray-100 space-y-2 text-xs text-gray-600">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 min-w-0">
              <MapPin className="w-3.5 h-3.5 text-gray-400 shrink-0" />
              <span className="truncate font-medium text-gray-700">{item.location}</span>
            </span>
            <span className="inline-flex items-center gap-1 shrink-0 text-gray-500">
              <Calendar className="w-3.5 h-3.5 text-gray-400" />
              <span>{formatDate(item.date)}</span>
            </span>
          </div>

          <div className="flex items-center justify-between pt-1 text-xs font-semibold text-navy">
            <span>View Details</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
          </div>
        </div>
      </div>
    </Link>
  );
}
