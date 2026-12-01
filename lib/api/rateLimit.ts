const requestLog = new Map<string, number[]>();

/**
 * Basit in-memory rate limiter (API route'larını aşırı isteğe karşı korur).
 */
export function checkRateLimit(
  identifier: string,
  maxRequests = 60,
  windowMs = 60_000
): boolean {
  const now = Date.now();
  const timestamps = requestLog.get(identifier) ?? [];
  const valid = timestamps.filter((t) => now - t < windowMs);

  if (valid.length >= maxRequests) {
    requestLog.set(identifier, valid);
    return false;
  }

  valid.push(now);
  requestLog.set(identifier, valid);
  return true;
}
