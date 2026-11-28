/**
 * Habits endpoint tests — GET /api/habits, POST /api/habits/toggle
 */
import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { createApp } from '../helpers/app.js';

const app = await createApp();

describe('GET /api/habits', () => {
  it('returns 200 for default user', async () => {
    const res = await request(app).get('/api/habits');
    expect(res.status).toBe(200);
  });

  it('returns habits summary with required fields', async () => {
    const res = await request(app).get('/api/habits');
    expect(res.body).toHaveProperty('today');
    expect(res.body).toHaveProperty('habits');
    expect(res.body).toHaveProperty('actionsCompletedToday');
    expect(res.body).toHaveProperty('dailyAdaptationScore');
    expect(res.body).toHaveProperty('weeklyProgress');
  });

  it('dailyAdaptationScore is between 0 and 100', async () => {
    const res = await request(app).get('/api/habits');
    expect(res.body.dailyAdaptationScore).toBeGreaterThanOrEqual(0);
    expect(res.body.dailyAdaptationScore).toBeLessThanOrEqual(100);
  });

  it('weeklyProgress is array of 7 entries', async () => {
    const res = await request(app).get('/api/habits');
    expect(Array.isArray(res.body.weeklyProgress)).toBe(true);
    expect(res.body.weeklyProgress.length).toBe(7);
  });
});

describe('POST /api/habits/toggle', () => {
  const TOGGLE_PAYLOAD = {
    userId: 'default-user',
    actionId: 'test-action-toggle',
    actionTitle: 'Test habit toggle action',
    category: 'CHANGE',
    completed: true,
  };

  it('returns 200 for valid toggle', async () => {
    const res = await request(app).post('/api/habits/toggle').send(TOGGLE_PAYLOAD);
    expect(res.status).toBe(200);
  });

  it('returns updated habit summary', async () => {
    const res = await request(app).post('/api/habits/toggle').send(TOGGLE_PAYLOAD);
    expect(res.body).toHaveProperty('actionsCompletedToday');
    expect(res.body).toHaveProperty('dailyAdaptationScore');
  });

  it('returns 400 for missing actionId', async () => {
    const res = await request(app)
      .post('/api/habits/toggle')
      .send({ userId: 'default-user', category: 'CHANGE', completed: true });
    expect(res.status).toBe(400);
  });

  it('returns 400 for invalid category', async () => {
    const res = await request(app)
      .post('/api/habits/toggle')
      .send({ ...TOGGLE_PAYLOAD, category: 'INVALID' });
    expect(res.status).toBe(400);
  });
});
