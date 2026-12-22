// Shared options for item categories and ABES campus locations
const CATEGORIES = [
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

const LOCATIONS = [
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

const MAX_PHOTO_BYTES = 500 * 1024; // 500 KB
const MAX_THUMBNAIL_BYTES = 60 * 1024; // 60 KB

module.exports = {
  CATEGORIES,
  LOCATIONS,
  MAX_PHOTO_BYTES,
  MAX_THUMBNAIL_BYTES,
};
