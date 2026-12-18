import { Redis } from "@upstash/redis"
import type { VisitorData, VisitorStore } from "./types"

const SESSION_PREFIX = "visited_session:"
const MIGRATION_KEY = "visited_sessions_migrated"

/**
 * Redis adapter — production store.
 * Uses SCARD on a set instead of KEYS * for O(1) counting.
 */
export function createRedisStore(redis: Redis): VisitorStore {
  const setKey = "visited_sessions"

  let initialized = false

  // Backfill once before reads or writes can observe the set. The Redis marker
  // also repairs a non-empty set that was populated before legacy migration,
  // and `initialized` keeps steady-state operations at O(1) per process.
  async function ensureVisitorSet() {
    if (initialized) return
    if ((await redis.scard(MIGRATION_KEY)) === 0) {
      const ids: string[] = []
      let cursor = "0"
      do {
        const [next, keys] = await redis.scan(cursor, {
          match: `${SESSION_PREFIX}*`,
          count: 500,
        })
        for (const key of keys) ids.push(key.slice(SESSION_PREFIX.length))
        cursor = next
      } while (cursor !== "0")

      // Publish the complete index in one write, never a partial scan.
      const [first, ...rest] = ids
      if (first) await redis.sadd(setKey, first, ...rest)
      await redis.sadd(MIGRATION_KEY, "1")
    }
    initialized = true
  }

  return {
    async markVisited(sessionId, data) {
      await ensureVisitorSet()
      const created = await redis.set(
        `${SESSION_PREFIX}${sessionId}`,
        JSON.stringify(data),
        {
          nx: true,
        },
      )
      await redis.sadd(setKey, sessionId)
      return created !== null
    },

    async count() {
      await ensureVisitorSet()
      return redis.scard(setKey)
    },
  }
}

/** In-memory adapter — tests and local fallback. */
export function createInMemoryStore(
  initial: Map<string, VisitorData> = new Map(),
): VisitorStore {
  const sessions = new Map(initial)

  return {
    async markVisited(sessionId, data) {
      if (sessions.has(sessionId)) {
        return false
      }
      sessions.set(sessionId, data)
      return true
    },

    async count() {
      return sessions.size
    },
  }
}

let singleton: VisitorStore | null = null

/** Resolve the production store (lazy Redis client). */
export function getVisitorStore(): VisitorStore {
  if (singleton) {
    return singleton
  }

  const url = process.env.UPSTASH_REDIS_REST_URL
  const token = process.env.UPSTASH_REDIS_REST_TOKEN

  if (!url || !token) {
    // Degrade gracefully without credentials (build / local)
    singleton = createInMemoryStore()
    return singleton
  }

  singleton = createRedisStore(new Redis({ url, token }))
  return singleton
}
