const MAX_BYTES = 480 * 1024; // Target safely under 500 KB

function dataUrlByteSize(dataUrl) {
  const base64 = dataUrl.split(',')[1] || '';
  const padding = base64.endsWith('==') ? 2 : base64.endsWith('=') ? 1 : 0;
  return Math.floor((base64.length * 3) / 4) - padding;
}

function loadImage(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error('Could not read image file.'));
      img.src = reader.result;
    };
    reader.onerror = () => reject(new Error('Could not read image file.'));
    reader.readAsDataURL(file);
  });
}

function drawToJpeg(img, maxDim, quality) {
  let width = img.naturalWidth;
  let height = img.naturalHeight;

  if (width > maxDim || height > maxDim) {
    if (width >= height) {
      height = Math.round((height * maxDim) / width);
      width = maxDim;
    } else {
      width = Math.round((width * maxDim) / height);
      height = maxDim;
    }
  }

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext('2d');
  // Fill white background so transparent PNGs do not turn black in JPEG
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, width, height);
  ctx.drawImage(img, 0, 0, width, height);

  return canvas.toDataURL('image/jpeg', quality);
}

// Compresses an uploaded photo in the browser to under 500 KB
// and creates a tiny thumbnail for fast list/search views.
export async function compressImage(file) {
  if (!file.type.startsWith('image/')) {
    throw new Error('Please choose a valid image file (JPG, PNG, or WebP).');
  }

  const img = await loadImage(file);

  let photo = '';
  const dimensions = [1024, 800, 640];
  const qualities = [0.8, 0.7, 0.6, 0.5, 0.4, 0.3];

  for (const dim of dimensions) {
    for (const q of qualities) {
      const attempt = drawToJpeg(img, dim, q);
      if (dataUrlByteSize(attempt) <= MAX_BYTES) {
        photo = attempt;
        break;
      }
    }
    if (photo) break;
  }

  if (!photo) {
    throw new Error('Photo could not be compressed under 500 KB. Try a smaller image.');
  }

  const thumbnail = drawToJpeg(img, 280, 0.6);
  const sizeKB = Math.round(dataUrlByteSize(photo) / 1024);

  return { photo, thumbnail, sizeKB };
}
