const loadedUrls = new Set<string>();

/**
 * Preload a single image URL and wait for decode() when supported,
 * never rejecting so slow/offline URLs cannot break a spin.
 */
export function preloadImage(url: string): Promise<void> {
  if (!url || loadedUrls.has(url)) {
    return Promise.resolve();
  }

  return new Promise((resolve) => {
    const img = new Image();
    img.decoding = 'async';
    img.referrerPolicy = 'no-referrer';

    const finish = () => {
      loadedUrls.add(url);
      resolve();
    };

    img.onload = () => {
      if (typeof img.decode === 'function') {
        img.decode().then(finish).catch(finish);
      } else {
        finish();
      }
    };
    img.onerror = () => resolve();
    img.src = url;
  });
}

/**
 * Preload a batch of image URLs with a strict maximum wait timeout
 * so the spin reveal never stalls on a slow mobile connection.
 */
export async function preloadBatchWithBudget(
  urls: string[],
  timeoutMs = 1400
): Promise<void> {
  const uniqueUrls = Array.from(new Set(urls)).filter(Boolean);
  if (uniqueUrls.length === 0) return;

  const batchPromise = Promise.all(uniqueUrls.map((u) => preloadImage(u)));
  const timeoutPromise = new Promise<void>((resolve) => {
    window.setTimeout(resolve, timeoutMs);
  });

  await Promise.race([batchPromise, timeoutPromise]);
}

/**
 * Resize and compress user-uploaded image files client-side via canvas
 * so mobile camera photos load instantly and fit comfortably in local storage.
 */
export function optimizeUploadedImage(
  file: File,
  maxDimension = 1080,
  quality = 0.82
): Promise<string> {
  return new Promise((resolve, reject) => {
    if (file.type === 'image/svg+xml') {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(new Error('Failed to read SVG file'));
      reader.readAsDataURL(file);
      return;
    }

    const objectUrl = URL.createObjectURL(file);
    const img = new Image();

    img.onload = () => {
      try {
        const { naturalWidth, naturalHeight } = img;
        let targetWidth = naturalWidth || maxDimension;
        let targetHeight = naturalHeight || maxDimension;

        if (targetWidth > maxDimension || targetHeight > maxDimension) {
          if (targetWidth >= targetHeight) {
            targetHeight = Math.round((targetHeight / targetWidth) * maxDimension);
            targetWidth = maxDimension;
          } else {
            targetWidth = Math.round((targetWidth / targetHeight) * maxDimension);
            targetHeight = maxDimension;
          }
        }

        const canvas = document.createElement('canvas');
        canvas.width = targetWidth;
        canvas.height = targetHeight;

        const ctx = canvas.getContext('2d');
        if (!ctx) {
          URL.revokeObjectURL(objectUrl);
          reject(new Error('Canvas context unavailable'));
          return;
        }

        ctx.fillStyle = '#F7F7F5';
        ctx.fillRect(0, 0, targetWidth, targetHeight);
        ctx.drawImage(img, 0, 0, targetWidth, targetHeight);

        const dataUrl = canvas.toDataURL('image/jpeg', quality);
        URL.revokeObjectURL(objectUrl);
        resolve(dataUrl);
      } catch (err) {
        URL.revokeObjectURL(objectUrl);
        reject(err);
      }
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error(`Could not decode ${file.name}`));
    };

    img.src = objectUrl;
  });
}
