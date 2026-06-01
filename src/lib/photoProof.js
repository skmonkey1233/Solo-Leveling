const MAX_WIDTH = 960;
const MAX_HEIGHT = 960;
const JPEG_QUALITY = 0.72;

function loadImageFromFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read this image. Try another photo.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('This file is not a readable image.'));
      img.onload = () => resolve({ img, rawDataUrl: reader.result });
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

function resizeToJpegDataUrl(img) {
  const ratio = Math.min(MAX_WIDTH / img.width, MAX_HEIGHT / img.height, 1);
  const width = Math.max(1, Math.round(img.width * ratio));
  const height = Math.max(1, Math.round(img.height * ratio));

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  ctx.drawImage(img, 0, 0, width, height);
  return canvas.toDataURL('image/jpeg', JPEG_QUALITY);
}

function localPhotoCheck({ file, width, height }) {
  if (!file.type.startsWith('image/')) {
    return { accepted: false, confidence: 0, reason: 'File is not an image.' };
  }

  if (file.size < 5_000) {
    return { accepted: false, confidence: 15, reason: 'Photo is too small. Upload a clearer image.' };
  }

  if (width < 240 || height < 180) {
    return { accepted: false, confidence: 25, reason: 'Photo resolution is too low. Take a clearer photo.' };
  }

  let confidence = 70;
  const notes = ['image saved as proof'];

  if (file.size > 20_000) {
    confidence += 10;
    notes.push('enough visual detail');
  }
  if (width >= 480 && height >= 360) {
    confidence += 10;
    notes.push('clear resolution');
  }
  if (file.lastModified && Date.now() - file.lastModified < 1000 * 60 * 60 * 24 * 14) {
    confidence += 5;
    notes.push('recent photo metadata');
  }

  return {
    accepted: true,
    confidence: Math.min(confidence, 95),
    reason: `Photo proof saved locally: ${notes.join(', ')}. Admin can review whether it matches the quest.`,
  };
}

export async function buildPhotoProof(file, questTitle) {
  if (!file) throw new Error('No photo selected.');
  if (!file.type.startsWith('image/')) throw new Error('Please upload or capture an image file.');

  const { img } = await loadImageFromFile(file);
  const verification = localPhotoCheck({ file, width: img.width, height: img.height });

  if (!verification.accepted) {
    throw new Error(verification.reason || 'Photo proof was rejected.');
  }

  const imageDataUrl = resizeToJpegDataUrl(img);

  return {
    status: 'verified',
    questTitle,
    imageDataUrl,
    filename: file.name || 'camera-proof.jpg',
    mimeType: 'image/jpeg',
    originalMimeType: file.type,
    originalSize: file.size,
    originalWidth: img.width,
    originalHeight: img.height,
    checkedAt: new Date().toISOString(),
    confidence: verification.confidence,
    note: verification.reason,
    evidence: ['photo uploaded by user', 'stored as quest proof'],
    verifiedBy: 'local-photo-proof',
    model: 'none',
  };
}
