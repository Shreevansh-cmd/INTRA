/**
 * Cache utility with TTL support
 * Prevents duplicate requests and rate limit violations
 */

interface CacheEntry<T> {
  data: T
  timestamp: number
  ttl: number
}

class TTLCache<T> {
  private cache: Map<string, CacheEntry<T>> = new Map()

  set(key: string, data: T, ttlMs: number): void {
    this.cache.set(key, {
      data,
      timestamp: Date.now(),
      ttl: ttlMs,
    })
  }

  get(key: string): T | null {
    const entry = this.cache.get(key)
    if (!entry) return null

    const age = Date.now() - entry.timestamp
    if (age > entry.ttl) {
      this.cache.delete(key)
      return null
    }

    return entry.data
  }

  has(key: string): boolean {
    return this.get(key) !== null
  }

  clear(): void {
    this.cache.clear()
  }

  size(): number {
    return this.cache.size
  }
}

// Request deduplication - if same request is in-flight, return same promise
class RequestDeduplicator {
  private inFlight: Map<string, Promise<any>> = new Map()

  async execute<T>(
    key: string,
    fn: () => Promise<T>
  ): Promise<T> {
    // If request already in flight, return same promise
    if (this.inFlight.has(key)) {
      return this.inFlight.get(key)!
    }

    // Execute request and store promise
    const promise = fn()
      .finally(() => {
        // Clean up after completion
        this.inFlight.delete(key)
      })

    this.inFlight.set(key, promise)
    return promise
  }
}

export { TTLCache, RequestDeduplicator }
