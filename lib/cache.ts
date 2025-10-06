// Simple in-memory cache for client-side data
class SimpleCache {
  private cache: Map<string, { data: any; timestamp: number }> = new Map();
  private defaultTTL: number = 5 * 60 * 1000; // 5 minutes default

  set(key: string, data: any, ttl?: number): void {
    const expiration = Date.now() + (ttl || this.defaultTTL);
    this.cache.set(key, { data, timestamp: expiration });
  }

  get(key: string): any | null {
    const item = this.cache.get(key);
    
    if (!item) {
      return null;
    }
    
    if (Date.now() > item.timestamp) {
      this.cache.delete(key);
      return null;
    }
    
    return item.data;
  }

  clear(): void {
    this.cache.clear();
  }

  delete(key: string): boolean {
    return this.cache.delete(key);
  }

  // Clear expired entries
  cleanup(): void {
    const now = Date.now();
    for (const [key, value] of this.cache.entries()) {
      if (now > value.timestamp) {
        this.cache.delete(key);
      }
    }
  }
}

// Export a singleton instance
export const cache = new SimpleCache();

// Utility function for fetch with caching
export async function fetchWithCache(
  url: string, 
  options: RequestInit = {}, 
  ttl?: number
): Promise<Response> {
  // Try to get from cache first (only for GET requests)
  if (options.method === undefined || options.method === 'GET') {
    const cached = cache.get(url);
    if (cached) {
      // Return a new Response object with cached data
      return new Response(JSON.stringify(cached), {
        status: 200,
        headers: {
          'Content-Type': 'application/json',
          'X-Cache': 'HIT',
        },
      });
    }
  }

  // Fetch from network
  const response = await fetch(url, options);
  
  // Cache successful responses (only for GET requests)
  if (response.ok && (options.method === undefined || options.method === 'GET')) {
    const data = await response.clone().json();
    cache.set(url, data, ttl);
  }
  
  // Add cache header to indicate miss
  const headers = new Headers(response.headers);
  headers.set('X-Cache', 'MISS');
  
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}