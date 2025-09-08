export type Target = {
  id: string;
  url: string;
  secret?: string;
  headers?: Record<string, string>;
  timeoutMs?: number;
  maxPayloadBytes?: number;
  rateLimitKey?: string;
};

export type DispatchOptions = {
  schemaVersion?: string;
  source?: string;
  tenantId?: string;
  traceId?: string;
  idempotencyKey?: string;
  delayMs?: number;
};

export type AttemptRecord = {
  attempt: number;
  startedAt: string;
  finishedAt: string;
  durationMs: number;
  status: number;
  ok: boolean;
  error?: string;
  respBody?: string;
};

export type DeliveryRecord = {
  deliveryId: string;
  event: string;
  targetId: string;
  createdAt: string;
  attempts: AttemptRecord[];
};

export interface Dispatcher<EventMap extends Record<string, unknown>> {
  enqueueFanout<E extends keyof EventMap>(
    event: E,
    payload: EventMap[E],
    targets: Target[],
    options?: DispatchOptions
  ): Promise<void>;

  enqueue<E extends keyof EventMap>(
    event: E,
    payload: EventMap[E],
    target: Target,
    options?: DispatchOptions
  ): Promise<void>;

  runWorker(concurrency?: number): Promise<void>;

  redeliver(deliveryId: string): Promise<string>;

  getDelivery(deliveryId: string): Promise<DeliveryRecord | null>;

  listRecent(query: {
    event?: string;
    targetId?: string;
    limit?: number;
    since?: Date;
  }): Promise<DeliveryRecord[]>;
}

export type Envelope<T = unknown> = {
  id: string;
  specversion: "1.0";
  type: string;
  source: string;
  subject?: string;
  time: string;
  datacontenttype: "application/json";
  dataschema?: string;
  schemaVersion?: string;
  tenantId?: string;
  traceId?: string;
  data: T;
};