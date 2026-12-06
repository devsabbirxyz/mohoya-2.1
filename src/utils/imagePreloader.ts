/**
 * Priority-queued background preloader for images & instant in-memory video Blob cache.
 * Keeps early screens snappy on mobile connections by loading visible assets first,
 * then warming the cake video into RAM during Lock/Curtain/Age screens for 0ms start.
 */

const decodedImageCache = new Set<string>();
const videoBlobUrlMap = new Map<string, string>();
const videoInflightMap = new Map<string, Promise<string>>();

function preloadSingleImage(src: string): Promise<void> {
  if (!src || decodedImageCache.has(src)) return Promise.resolve();

  return new Promise<void>((resolve) => {
    const img = new Image();
    img.decoding = 'async';
    img.src = src;

    const done = () => {
      decodedImageCache.add(src);
      resolve();
    };

    if (typeof img.decode === 'function') {
      img.decode().then(done).catch(done);
    } else {
      img.onload = done;
      img.onerror = done;
    }
  });
}

export async function preloadAllAssets(urls: string[], concurrency = 4): Promise<void> {
  const queue = Array.from(new Set(urls)).filter((u) => u && !decodedImageCache.has(u));
  if (queue.length === 0) return;

  let cursor = 0;
  const workerCount = Math.min(concurrency, queue.length);
  const workers = Array.from({ length: workerCount }, async () => {
    while (cursor < queue.length) {
      const idx = cursor;
      cursor += 1;
      await preloadSingleImage(queue[idx]);
    }
  });

  await Promise.all(workers);
}

/**
 * Fetches a short MP4 into an in-memory Blob URL so <video> plays with 0ms buffering
 * the moment CakeBlowScreen mounts.
 */
export function preloadVideoBlob(src: string): Promise<string> {
  const existing = videoBlobUrlMap.get(src);
  if (existing) return Promise.resolve(existing);

  const inflight = videoInflightMap.get(src);
  if (inflight) return inflight;

  const task = fetch(src, { cache: 'force-cache' })
    .then((res) => {
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return res.blob();
    })
    .then((blob) => {
      const objectUrl = URL.createObjectURL(blob);
      videoBlobUrlMap.set(src, objectUrl);
      videoInflightMap.delete(src);
      return objectUrl;
    })
    .catch(() => {
      videoInflightMap.delete(src);
      return src;
    });

  videoInflightMap.set(src, task);
  return task;
}

export function getPreloadedVideoUrl(src: string): string {
  return videoBlobUrlMap.get(src) || src;
}
