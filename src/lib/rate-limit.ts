/**
 * Oddiy sirpanuvchi oyna limiteri (xotirada). Bitta server nusxasi doirasida ishlaydi.
 * Serverless muhitda nusxalar ko'p bo'lishi mumkin — shuning uchun murojaatlar uchun
 * DB darajasida ham cheklov bor (support_tickets: IP xeshi bo'yicha soatlik hisob).
 */
type Bucket = { hits: number[] };
const buckets = new Map<string, Bucket>();

export function rateLimit(key: string, limit: number, windowMs: number, now = Date.now()) {
  const bucket = buckets.get(key) ?? { hits: [] };
  bucket.hits = bucket.hits.filter((t) => now - t < windowMs);
  const allowed = bucket.hits.length < limit;
  if (allowed) bucket.hits.push(now);
  buckets.set(key, bucket);
  if (buckets.size > 10_000) {
    for (const [k, b] of buckets) if (!b.hits.some((t) => now - t < windowMs)) buckets.delete(k);
  }
  return { allowed, remaining: Math.max(0, limit - bucket.hits.length) };
}

export function resetRateLimits() {
  buckets.clear();
}
