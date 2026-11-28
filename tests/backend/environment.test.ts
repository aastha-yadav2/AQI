/**
 * Environment endpoint tests — GET /api/environment
 */
import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { createApp } from '../helpers/app.js';

const app = await createApp();

describe('GET /api/environment', () => {
  it('returns 200 with default coords', async () => {
    const res = await request(app).get('/api/environment');
    expect(res.status).toBe(200);
  });

  it('response includes required fields', async () => {
    const res = await request(app).get('/api/environment?lat=28.6139&lon=77.209&name=NewDelhi');
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('aqi');
    expect(res.body).toHaveProperty('aqiCategory');
    expect(res.body).toHaveProperty('weather');
    expect(res.body).toHaveProperty('location');
    expect(res.body).toHaveProperty('pollutants');
    expect(res.body).toHaveProperty('hourly');
    expect(res.body).toHaveProperty('isDemo');
    expect(res.body).toHaveProperty('lastUpdated');
  });

  it('demo mode returns isDemo:true', async () => {
    const res = await request(app).get('/api/environment?demo=true&scenario=high_pollution');
    expect(res.status).toBe(200);
    expect(res.body.isDemo).toBe(true);
  });

  it('demo mode with moderate_pollution scenario', async () => {
    const res = await request(app).get('/api/environment?demo=true&scenario=moderate_pollution');
    expect(res.status).toBe(200);
    expect(res.body.isDemo).toBe(true);
    expect(res.body.demoScenarioId).toBe('moderate_pollution');
  });

  it('demo mode with improved_air scenario', async () => {
    const res = await request(app).get('/api/environment?demo=true&scenario=improved_air');
    expect(res.status).toBe(200);
    expect(res.body.isDemo).toBe(true);
  });

  it('invalid scenario falls back to high_pollution', async () => {
    const res = await request(app).get('/api/environment?demo=true&scenario=not_a_real_scenario');
    expect(res.status).toBe(200);
    // Should still return a valid response (falls back to high_pollution)
    expect(res.body).toHaveProperty('isDemo');
  });

  it('non-finite lat/lon defaults gracefully', async () => {
    const res = await request(app).get('/api/environment?lat=abc&lon=xyz');
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('aqi');
  });

  it('hourly is an array', async () => {
    const res = await request(app).get('/api/environment');
    expect(Array.isArray(res.body.hourly)).toBe(true);
  });

  it('weather has required fields', async () => {
    const res = await request(app).get('/api/environment');
    expect(res.body.weather).toHaveProperty('temperatureC');
    expect(res.body.weather).toHaveProperty('humidityPercent');
    expect(res.body.weather).toHaveProperty('windSpeedKmh');
    expect(res.body.weather).toHaveProperty('conditionLabel');
    expect(res.body.weather).toHaveProperty('source');
    expect(res.body.weather).toHaveProperty('status');
  });
});
