export interface Answer { allowed: boolean; remaining: number; retryAfter: number | null }
declare abstract class Limiter { allow(client: string, cost?: number): Answer }
export class TokenBucket extends Limiter { constructor(capacity: number, refillPerSecond: number, clock: () => number) }
export class SlidingWindow extends Limiter { constructor(limit: number, windowSeconds: number, clock: () => number) }
