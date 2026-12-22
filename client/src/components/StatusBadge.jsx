import React from 'react';

export function TypeBadge({ type, overlay = false }) {
  const isLost = type === 'lost';
  if (overlay) {
    return (
      <span
        className={`inline-flex items-center px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide rounded-md shadow-sm ${
          isLost ? 'bg-campusRed text-white' : 'bg-green-700 text-white'
        }`}
      >
        {isLost ? 'Lost' : 'Found'}
      </span>
    );
  }

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 text-xs font-semibold rounded-md border ${
        isLost
          ? 'bg-red-50 text-campusRed border-red-200'
          : 'bg-green-50 text-green-800 border-green-200'
      }`}
    >
      {isLost ? 'Lost' : 'Found'}
    </span>
  );
}

export function StatusBadge({ status }) {
  const styles = {
    open: 'bg-blue-50 text-navy border-blue-200',
    claimed: 'bg-amber-50 text-amber-800 border-amber-200',
    handed_over: 'bg-green-50 text-green-800 border-green-200',
    pending: 'bg-amber-50 text-amber-800 border-amber-200',
    approved: 'bg-green-50 text-green-800 border-green-200',
    rejected: 'bg-red-50 text-campusRed border-red-200',
    active: 'bg-green-50 text-green-800 border-green-200',
    blocked: 'bg-red-50 text-campusRed border-red-200',
  };

  const labels = {
    open: 'Open',
    claimed: 'Approved',
    handed_over: 'Handed Over',
    pending: 'Pending',
    approved: 'Approved',
    rejected: 'Rejected',
    active: 'Active',
    blocked: 'Blocked',
  };

  return (
    <span
      className={`inline-flex items-center whitespace-nowrap px-2.5 py-0.5 text-xs font-medium rounded-md border ${
        styles[status] || 'bg-gray-50 text-gray-700 border-gray-200'
      }`}
    >
      {labels[status] || status}
    </span>
  );
}
