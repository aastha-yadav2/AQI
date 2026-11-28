/**
 * Health endpoint tests — GET /api/health
 */
import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { createApp } from '../helpers/app.js';

const app = await createApp();

describe('GET /api/health', () => {
  it('returns 200 OK', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
  });

  it('returns ok:true', async () => {
    const res = await request(app).get('/api/health');
    expect(res.body.ok).toBe(true);
  });

  it('returns service name', async () => {
    const res = await request(app).get('/api/health');
    expect(res.body.service).toBe('breathewise-api');
  });

  it('returns valid aiMode field', async () => {
    const res = await request(app).get('/api/health');
    expect(['gemini_plus_rules', 'deterministic_rules']).toContain(res.body.aiMode);
  });

  it('returns valid databaseMode field', async () => {
    const res = await request(app).get('/api/health');
    expect(['supabase', 'local_json_store']).toContain(res.body.databaseMode);
  });

  it('returns ISO timestamp', async () => {
    const res = await request(app).get('/api/health');
    expect(res.body.timestamp).toMatch(/^\d{4}-\d{2}-\d{2}T/);
  });

  it('does NOT expose stack traces on success', async () => {
    const res = await request(app).get('/api/health');
    expect(JSON.stringify(res.body)).not.toMatch(/at Object\.|at Module\.|node:internal/);
  });
});
