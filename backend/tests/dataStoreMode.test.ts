import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import './setupEnv';
import { resolveDataStoreMode } from '../src/repositories';

describe('resolveDataStoreMode', () => {
  it('honours an explicit DATA_STORE', () => {
    assert.equal(resolveDataStoreMode({ DATA_STORE: 'memory', DATABASE_URL: 'postgres://x' }), 'memory');
    assert.equal(resolveDataStoreMode({ DATA_STORE: 'Postgres' }), 'postgres');
  });

  it('falls back to postgres when DATABASE_URL is set, memory otherwise', () => {
    assert.equal(resolveDataStoreMode({ DATABASE_URL: 'postgres://x' }), 'postgres');
    assert.equal(resolveDataStoreMode({}), 'memory');
  });

  it('rejects an unknown value instead of guessing', () => {
    assert.throws(() => resolveDataStoreMode({ DATA_STORE: 'mongo' }), /DATA_STORE/);
  });
});
