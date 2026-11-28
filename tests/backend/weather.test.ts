/**
 * Weather endpoint tests — GET /api/weather
 */
import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { createApp } from '../helpers/app.js';

const app = await createApp();

describe('GET /api/weather', () => {
  it('returns 200 with default coords', async () => {
    const res = await request(app).get('/api/weather');
    expect(res.status).toBe(200);
  });

  it('returns location, weather, isDemo fields', async () => {
    const res = await request(app).get('/api/weather');
    expect(res.body).toHaveProperty('location');
    expect(res.body).toHaveProperty('weather');
    expect(res.body).toHaveProperty('isDemo');
  });

  it('weather has temperatureC field', async () => {
    const res = await request(app).get('/api/weather');
    expect(res.body.weather).toHaveProperty('temperatureC');
  });

  it('demo mode returns isDemo:true', async () => {
    const res = await request(app).get('/api/weather?demo=true');
    expect(res.status).toBe(200);
    expect(res.body.isDemo).toBe(true);
  });

  it('custom coords are accepted', async () => {
    const res = await request(app).get('/api/weather?lat=19.076&lon=72.877');
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('weather');
  });
});
