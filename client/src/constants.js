export const CATEGORIES = [
  'ID Card',
  'Electronics',
  'Books & Notes',
  'Wallet & Keys',
  'Bottle & Lunchbox',
  'Bag',
  'Accessories',
  'Clothing',
  'Other',
];

export const LOCATIONS = [
  'Main Gate',
  'Library',
  'Canteen',
  'AB1',
  'AB2',
  'AB3',
  'AB4',
  'Auditorium',
  'Playground',
  'Parking',
  'Hostel',
  'Other',
];

export function formatDate(dateStr) {
  if (!dateStr) return '';
  const parts = String(dateStr).split('-');
  if (parts.length !== 3) return dateStr;
  const dateObj = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
  if (Number.isNaN(dateObj.getTime())) return dateStr;
  return dateObj.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function statusLabel(status) {
  if (status === 'open') return 'Open';
  if (status === 'claimed') return 'Claim Approved';
  if (status === 'handed_over') return 'Handed Over';
  return status;
}

export function todayISO() {
  const now = new Date();
  const offset = now.getTimezoneOffset() * 60000;
  return new Date(now.getTime() - offset).toISOString().slice(0, 10);
}
