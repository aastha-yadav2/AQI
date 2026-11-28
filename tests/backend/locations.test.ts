/**
 * Location search endpoint tests — GET /api/locations/search
 */
import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { createApp } from '../helpers/app.js';

const app = await createApp();

describe('GET /api/locations/search', () => {
  it('returns empty results for no query', async () => {
    const res = await request(app).get('/api/locations/search');
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('results');
    expect(Array.isArray(res.body.results)).toBe(true);
    expect(res.body.results.length).toBe(0);
  });

  it('returns empty results for whitespace-only query', async () => {
    const res = await request(app).get('/api/locations/search?q=   ');
    expect(res.status).toBe(200);
    expect(res.body.results).toHaveLength(0);
  });

  it('returns results array for valid query', async () => {
    const res = await request(app).get('/api/locations/search?q=Delhi');
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('results');
    expect(Array.isArray(res.body.results)).toBe(true);
  });

  it('handles very long query without crashing', async () => {
    const longQuery = 'A'.repeat(500);
    const res = await request(app).get(`/api/locations/search?q=${longQuery}`);
    expect([200, 400, 429]).toContain(res.status);
  });

  it('handles special characters in query', async () => {
    const res = await request(app).get('/api/locations/search?q=New+York');
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.results)).toBe(true);
  });
});
