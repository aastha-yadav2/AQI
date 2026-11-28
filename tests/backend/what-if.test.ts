/**
 * What-If Planner endpoint tests — POST /api/what-if
 */
import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { createApp } from '../helpers/app.js';

const app = await createApp();

const VALID_WHAT_IF = {
  activity: 'Basketball',
  plannedTime: '6 PM',
  durationMinutes: 60,
  location: 'Outdoor court, New Delhi',
  transportMode: 'walking',
};

const OUTDOOR_WALK = {
  activity: 'Evening outdoor walk',
  plannedTime: '7 PM',
  durationMinutes: 45,
  location: 'Local park',
  transportMode: 'walking',
};

describe('POST /api/what-if', () => {
  it('returns 200 for valid basketball scenario', async () => {
    const res = await request(app).post('/api/what-if').send(VALID_WHAT_IF);
    expect(res.status).toBe(200);
  });

  it('returns valid what-if response structure', async () => {
    const res = await request(app).post('/api/what-if').send(VALID_WHAT_IF);
    expect(res.body).toHaveProperty('yourPlan');
    expect(res.body).toHaveProperty('environmentalContext');
    expect(res.body).toHaveProperty('recommendedDecision');
    expect(res.body).toHaveProperty('riskLevel');
    expect(res.body).toHaveProperty('whyWeRecommendIt');
    expect(res.body).toHaveProperty('alternativeOptions');
    expect(res.body).toHaveProperty('sourceType');
  });

  it('returns valid riskLevel enum', async () => {
    const res = await request(app).post('/api/what-if').send(VALID_WHAT_IF);
    expect(['low', 'moderate', 'elevated', 'high']).toContain(res.body.riskLevel);
  });

  it('returns valid recommendedDecision', async () => {
    const res = await request(app).post('/api/what-if').send(VALID_WHAT_IF);
    const validDecisions = [
      'Proceed with current plan',
      'Modify the activity',
      'Change timing',
      'Choose an alternative location',
      'Reduce duration',
      'Consider an indoor alternative',
    ];
    expect(validDecisions).toContain(res.body.recommendedDecision);
  });

  it('outdoor walk scenario returns 200', async () => {
    const res = await request(app).post('/api/what-if').send(OUTDOOR_WALK);
    expect(res.status).toBe(200);
  });

  it('returns 400 for missing activity field', async () => {
    const res = await request(app)
      .post('/api/what-if')
      .send({ plannedTime: '6 PM', durationMinutes: 60, location: 'Park', transportMode: 'walking' });
    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('error');
  });

  it('returns 400 for activity too short', async () => {
    const res = await request(app)
      .post('/api/what-if')
      .send({ ...VALID_WHAT_IF, activity: 'X' });
    expect(res.status).toBe(400);
  });

  it('returns 400 for duration out of range', async () => {
    const res = await request(app)
      .post('/api/what-if')
      .send({ ...VALID_WHAT_IF, durationMinutes: 1 });
    expect(res.status).toBe(400);
  });

  it('alternativeOptions is an array', async () => {
    const res = await request(app).post('/api/what-if').send(VALID_WHAT_IF);
    expect(Array.isArray(res.body.alternativeOptions)).toBe(true);
  });
});
