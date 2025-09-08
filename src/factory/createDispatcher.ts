import type { Dispatcher } from '../types/public.js';

export type FactoryConfig = {
  redisUrl?: string;
  postgresUrl?: string;
  timeoutMs?: number;
  userAgent?: string;
};

export function createDispatcher<EventMap extends Record<string, unknown>>(
  config: FactoryConfig = {}
): Dispatcher<EventMap> {
  throw new Error('Not implemented yet - Phase 0 skeleton only');
}