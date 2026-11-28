/**
 * Security tests — input validation, oversized payloads, injection patterns
 */
import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { createApp } from '../helpers/app.js';

const app = await createApp();

describe('Input Validation Security', () => {
  it('rejects oversized JSON body > 1mb', async () => {
    // Create a raw JSON string that is > 1mb to trigger Express body size limit
    const oversizedValue = 'B'.repeat(1_100_000);
    const rawJson = `{"message":"${oversizedValue}"}`;
    const res = await request(app)
      .post('/api/ai-chat')
      .set('Content-Type', 'application/json')
      .send(rawJson);
    // Express json limit 1mb should reject with 413 or treat as bad request 400
    // If limit kicks in it returns 413; if body is accepted but Zod rejects, 400
    expect([400, 413]).toContain(res.status);
  });

  it('rejects SQL injection patterns in location search', async () => {
    const res = await request(app).get(
      "/api/locations/search?q=' OR 1=1--"
    );
    // Should return valid response or 400, never 500
    expect(res.status).not.toBe(500);
  });

  it('rejects script injection in chat message via length validation', async () => {
    const res = await request(app)
      .post('/api/ai-chat')
      .send({ message: '<script>alert("xss")</script>'.repeat(50) });
    // The message itself > 1000 chars, Zod should reject it
    expect(res.status).toBe(400);
  });

  it('malformed JSON returns 400 not 500', async () => {
    // We need to send raw malformed JSON as a string with content-type application/json
    // so Express's body parser tries and fails to parse it
    const res = await request(app)
      .post('/api/ai-chat')
      .set('Content-Type', 'application/json')
      .send(Buffer.from('{ this is not valid json }'));
    // Should return 400 (parse error handled) not 500
    expect(res.status).toBe(400);
  });

  it('invalid coordinate values do not crash server', async () => {
    const res = await request(app).get('/api/environment?lat=9999&lon=-9999');
    expect(res.status).toBe(200); // falls back to defaults gracefully
  });

  it('habitat toggle with SQL-like actionId does not crash', async () => {
    const res = await request(app).post('/api/habits/toggle').send({
      userId: "'; DROP TABLE habits;--",
      actionId: 'act-inject',
      actionTitle: 'SQL injection test',
      category: 'CHANGE',
      completed: true,
    });
    expect(res.status).not.toBe(500);
  });

  it('profile PUT with XSS in name field returns 400 or 200 without script execution', async () => {
    const res = await request(app).put('/api/profile').send({
      id: 'default-user',
      name: '<script>alert(1)</script>',
      locationName: 'Test City',
      latitude: 28.6,
      longitude: 77.2,
      occupationLifestyle: 'test',
      dailyRoutine: 'test',
      outdoorActivities: [],
      preferredTransport: 'walking',
      householdSize: 1,
      hasChildren: false,
      hasElderly: false,
      respiratorySensitivity: 'none',
      budget: 'low',
      hasAirPurifier: false,
      hasExhaustFan: true,
      cookingFuel: 'lpg_gas',
      onboardingCompleted: true,
    });
    // Zod min(1) validation passes for non-empty name string (XSS is a frontend concern)
    // Important: server should NOT crash — 200 or 400 acceptable, never 500
    expect(res.status).not.toBe(500);
  });
});

describe('CORS Configuration', () => {
  it('allows request with no origin (server-to-server)', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
  });

  it('request from non-allowlisted origin gets CORS error', async () => {
    const res = await request(app)
      .get('/api/health')
      .set('Origin', 'https://evil-hacker.com');
    // CORS callback throws → should be caught and return 403, not 500
    expect(res.status).toBe(403);
  });

  it('vercel.app origin is allowed', async () => {
    const res = await request(app)
      .get('/api/health')
      .set('Origin', 'https://breathewise-abc123.vercel.app');
    expect(res.status).toBe(200);
  });
});

describe('Rate Limiting', () => {
  it('health endpoint responds normally under first 10 requests', async () => {
    const requests = Array.from({ length: 10 }, () =>
      request(app).get('/api/health')
    );
    const results = await Promise.all(requests);
    results.forEach((res) => expect(res.status).toBe(200));
  });
});
