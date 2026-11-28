/**
 * Profile endpoint tests — GET/PUT /api/profile
 */
import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { createApp } from '../helpers/app.js';

const app = await createApp();

const VALID_PROFILE = {
  id: 'test-user-' + Date.now(),
  name: 'Test User',
  locationName: 'Mumbai, India',
  latitude: 19.076,
  longitude: 72.877,
  occupationLifestyle: 'Software engineer working from home',
  dailyRoutine: 'Morning walk at 7 AM, work from 9–6 PM',
  outdoorActivities: ['Walking', 'Cycling'],
  preferredTransport: 'public_transport',
  householdSize: 2,
  hasChildren: false,
  hasElderly: false,
  respiratorySensitivity: 'none',
  budget: 'moderate',
  hasAirPurifier: true,
  hasExhaustFan: true,
  cookingFuel: 'lpg_gas',
  onboardingCompleted: true,
};

describe('GET /api/profile', () => {
  it('returns 200 for default user', async () => {
    const res = await request(app).get('/api/profile');
    expect(res.status).toBe(200);
  });

  it('returns profile with id field', async () => {
    const res = await request(app).get('/api/profile');
    expect(res.body).toHaveProperty('id');
    expect(res.body).toHaveProperty('name');
    expect(res.body).toHaveProperty('locationName');
  });
});

describe('PUT /api/profile', () => {
  it('saves a valid profile and returns it', async () => {
    const res = await request(app).put('/api/profile').send(VALID_PROFILE);
    expect(res.status).toBe(200);
    expect(res.body.name).toBe(VALID_PROFILE.name);
  });

  it('returns 400 for missing required fields', async () => {
    const res = await request(app).put('/api/profile').send({ name: '' });
    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('error');
  });

  it('returns 400 for invalid householdSize', async () => {
    const res = await request(app)
      .put('/api/profile')
      .send({ ...VALID_PROFILE, householdSize: 999 });
    expect(res.status).toBe(400);
  });

  it('returns 400 for invalid preferredTransport', async () => {
    const res = await request(app)
      .put('/api/profile')
      .send({ ...VALID_PROFILE, preferredTransport: 'spaceship' });
    expect(res.status).toBe(400);
  });
});

describe('GET /api/profiles/presets', () => {
  it('returns presets object', async () => {
    const res = await request(app).get('/api/profiles/presets');
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('presets');
    expect(typeof res.body.presets).toBe('object');
  });
});
