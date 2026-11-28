/**
 * Indoor Recommendations endpoint tests — GET/POST /api/indoor-recommendations
 */
import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { createApp } from '../helpers/app.js';

const app = await createApp();

const VALID_INDOOR = {
  homeType: 'apartment',
  roomSizeSqFt: 300,
  ventilationAvailability: 'single_window',
  hasAirPurifier: false,
  cookingFuel: 'lpg_gas',
  indoorSmokingExposure: false,
  budget: 'low',
  householdMembers: 3,
  hasSensitiveMembers: false,
  outdoorAqi: 150,
};

describe('GET /api/indoor-recommendations', () => {
  it('returns 200 with default params', async () => {
    const res = await request(app).get('/api/indoor-recommendations');
    expect(res.status).toBe(200);
  });

  it('response has ventilationGuidance', async () => {
    const res = await request(app).get('/api/indoor-recommendations');
    expect(res.body).toHaveProperty('ventilationGuidance');
    expect(res.body.ventilationGuidance).toHaveProperty('shouldOpenWindows');
    expect(res.body.ventilationGuidance).toHaveProperty('windowAdvice');
  });

  it('response has tip levels', async () => {
    const res = await request(app).get('/api/indoor-recommendations');
    expect(res.body).toHaveProperty('level1NoCost');
    expect(res.body).toHaveProperty('level2LowCost');
    expect(res.body).toHaveProperty('level3Equipment');
  });
});

describe('POST /api/indoor-recommendations', () => {
  it('returns 200 for valid payload', async () => {
    const res = await request(app).post('/api/indoor-recommendations').send(VALID_INDOOR);
    expect(res.status).toBe(200);
  });

  it('returns ventilationGuidance with shouldOpenWindows boolean', async () => {
    const res = await request(app).post('/api/indoor-recommendations').send(VALID_INDOOR);
    expect(typeof res.body.ventilationGuidance.shouldOpenWindows).toBe('boolean');
  });

  it('high AQI causes shouldOpenWindows to be false', async () => {
    const res = await request(app)
      .post('/api/indoor-recommendations')
      .send({ ...VALID_INDOOR, outdoorAqi: 350 });
    expect(res.status).toBe(200);
    expect(res.body.ventilationGuidance.shouldOpenWindows).toBe(false);
  });

  it('returns 400 for invalid homeType', async () => {
    const res = await request(app)
      .post('/api/indoor-recommendations')
      .send({ ...VALID_INDOOR, homeType: 'castle' });
    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('error');
  });

  it('returns 400 for roomSizeSqFt too small', async () => {
    const res = await request(app)
      .post('/api/indoor-recommendations')
      .send({ ...VALID_INDOOR, roomSizeSqFt: 10 });
    expect(res.status).toBe(400);
  });

  it('returns 400 for missing required fields', async () => {
    const res = await request(app).post('/api/indoor-recommendations').send({});
    expect(res.status).toBe(400);
  });

  it('limitations is an array', async () => {
    const res = await request(app).post('/api/indoor-recommendations').send(VALID_INDOOR);
    expect(Array.isArray(res.body.limitations)).toBe(true);
  });
});
