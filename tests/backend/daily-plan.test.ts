/**
 * Daily plan endpoint tests — POST /api/daily-plan
 */
import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { createApp } from '../helpers/app.js';

const app = await createApp();

describe('POST /api/daily-plan', () => {
  it('returns 200 with empty body', async () => {
    const res = await request(app).post('/api/daily-plan').send({});
    expect(res.status).toBe(200);
  });

  it('returns valid daily plan structure', async () => {
    const res = await request(app).post('/api/daily-plan').send({});
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('summary');
    expect(res.body).toHaveProperty('conditions');
    expect(res.body).toHaveProperty('actions');
    expect(res.body).toHaveProperty('categories');
    expect(res.body).toHaveProperty('generatedBy');
    expect(res.body).toHaveProperty('generatedAt');
    expect(Array.isArray(res.body.actions)).toBe(true);
  });

  it('returns valid categories structure', async () => {
    const res = await request(app).post('/api/daily-plan').send({});
    expect(res.body.categories).toHaveProperty('activityPlanner');
    expect(res.body.categories).toHaveProperty('commutePlanner');
    expect(res.body.categories).toHaveProperty('errandPlanner');
    expect(res.body.categories).toHaveProperty('homeEnvironment');
  });

  it('demo mode works in daily plan', async () => {
    const res = await request(app)
      .post('/api/daily-plan')
      .send({ demoScenario: 'high_pollution', forceDemo: true });
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('generatedBy');
  });

  it('returns generatedBy field matching valid enum', async () => {
    const res = await request(app).post('/api/daily-plan').send({});
    expect(['gemini_plus_rules', 'deterministic_rules']).toContain(res.body.generatedBy);
  });

  it('alternativeActivities is an array', async () => {
    const res = await request(app).post('/api/daily-plan').send({});
    expect(Array.isArray(res.body.alternativeActivities)).toBe(true);
  });

  it('limitations is an array', async () => {
    const res = await request(app).post('/api/daily-plan').send({});
    expect(Array.isArray(res.body.limitations)).toBe(true);
  });
});
