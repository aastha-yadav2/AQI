/**
 * Community challenges endpoint tests
 */
import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { createApp } from '../helpers/app.js';

const app = await createApp();

describe('GET /api/community-challenges', () => {
  it('returns 200', async () => {
    const res = await request(app).get('/api/community-challenges');
    expect(res.status).toBe(200);
  });

  it('returns challenges array', async () => {
    const res = await request(app).get('/api/community-challenges');
    expect(res.body).toHaveProperty('challenges');
    expect(Array.isArray(res.body.challenges)).toBe(true);
    expect(res.body.challenges.length).toBeGreaterThan(0);
  });

  it('each challenge has required fields', async () => {
    const res = await request(app).get('/api/community-challenges');
    const ch = res.body.challenges[0];
    expect(ch).toHaveProperty('id');
    expect(ch).toHaveProperty('title');
    expect(ch).toHaveProperty('description');
    expect(ch).toHaveProperty('targetActions');
    expect(ch).toHaveProperty('participantsCount');
  });

  it('returns leaderboard array', async () => {
    const res = await request(app).get('/api/community-challenges');
    expect(res.body).toHaveProperty('leaderboard');
    expect(Array.isArray(res.body.leaderboard)).toBe(true);
  });
});

describe('POST /api/community-challenges/action', () => {
  it('returns 200 for valid known challengeId', async () => {
    const res = await request(app)
      .post('/api/community-challenges/action')
      .send({ challengeId: 'shared-commute' });
    expect(res.status).toBe(200);
  });

  it('returns updated challenges list', async () => {
    const res = await request(app)
      .post('/api/community-challenges/action')
      .send({ challengeId: 'indoor-source-reset' });
    expect(res.body).toHaveProperty('challenges');
  });

  it('returns 404 for non-existent challengeId', async () => {
    const res = await request(app)
      .post('/api/community-challenges/action')
      .send({ challengeId: 'challenge-does-not-exist-xyz' });
    expect(res.status).toBe(404);
    expect(res.body).toHaveProperty('error');
  });

  it('returns 400 for missing challengeId', async () => {
    const res = await request(app)
      .post('/api/community-challenges/action')
      .send({});
    expect(res.status).toBe(400);
  });
});
