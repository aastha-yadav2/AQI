/**
 * Weekly insights endpoint tests — GET /api/weekly-insights
 */
import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { createApp } from '../helpers/app.js';

const app = await createApp();

describe('GET /api/weekly-insights', () => {
  it('returns 200', async () => {
    const res = await request(app).get('/api/weekly-insights');
    expect(res.status).toBe(200);
  });

  it('returns required fields', async () => {
    const res = await request(app).get('/api/weekly-insights');
    expect(res.body).toHaveProperty('activitiesModified');
    expect(res.body).toHaveProperty('actionsCompleted');
    expect(res.body).toHaveProperty('mostCommonCondition');
    expect(res.body).toHaveProperty('routineAdjustments');
    expect(res.body).toHaveProperty('streakDays');
    expect(res.body).toHaveProperty('insightHeadline');
    expect(res.body).toHaveProperty('weeklyProgress');
  });

  it('routineAdjustments is array', async () => {
    const res = await request(app).get('/api/weekly-insights');
    expect(Array.isArray(res.body.routineAdjustments)).toBe(true);
  });

  it('weeklyProgress is array of 7', async () => {
    const res = await request(app).get('/api/weekly-insights');
    expect(Array.isArray(res.body.weeklyProgress)).toBe(true);
    expect(res.body.weeklyProgress.length).toBe(7);
  });

  it('insightHeadline is a non-empty string', async () => {
    const res = await request(app).get('/api/weekly-insights');
    expect(typeof res.body.insightHeadline).toBe('string');
    expect(res.body.insightHeadline.length).toBeGreaterThan(0);
  });

  it('streakDays is a positive integer', async () => {
    const res = await request(app).get('/api/weekly-insights');
    expect(Number.isInteger(res.body.streakDays)).toBe(true);
    expect(res.body.streakDays).toBeGreaterThanOrEqual(0);
  });
});
