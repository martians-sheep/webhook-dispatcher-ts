import { describe, it, expect } from 'vitest';
import { createDispatcher } from '../index.js';

describe('webhook-dispatcher', () => {
  it('exports createDispatcher function', () => {
    expect(typeof createDispatcher).toBe('function');
  });

  it('createDispatcher throws not implemented error (Phase 0)', () => {
    expect(() => createDispatcher({})).toThrow('Not implemented yet');
  });
});