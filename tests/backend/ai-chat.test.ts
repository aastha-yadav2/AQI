/**
 * AI Chat endpoint tests — POST /api/ai-chat
 */
import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { createApp } from '../helpers/app.js';

const app = await createApp();

const VALID_CHAT = {
  message: 'Is it safe to exercise outdoors today in Delhi?',
};

describe('POST /api/ai-chat', () => {
  it('returns 200 for valid message', async () => {
    const res = await request(app).post('/api/ai-chat').send(VALID_CHAT);
    expect(res.status).toBe(200);
  });

  it('returns valid ai-chat response structure', async () => {
    const res = await request(app).post('/api/ai-chat').send(VALID_CHAT);
    expect(res.body).toHaveProperty('reply');
    expect(res.body).toHaveProperty('reasoning');
    expect(res.body).toHaveProperty('verifiedFactsUsed');
    expect(res.body).toHaveProperty('assumptionsOrGaps');
    expect(res.body).toHaveProperty('suggestedFollowUps');
    expect(res.body).toHaveProperty('generatedBy');
  });

  it('reply is a non-empty string', async () => {
    const res = await request(app).post('/api/ai-chat').send(VALID_CHAT);
    expect(typeof res.body.reply).toBe('string');
    expect(res.body.reply.length).toBeGreaterThan(0);
  });

  it('generatedBy is a valid enum', async () => {
    const res = await request(app).post('/api/ai-chat').send(VALID_CHAT);
    expect(['gemini_plus_rules', 'deterministic_rules']).toContain(res.body.generatedBy);
  });

  it('verifiedFactsUsed is array', async () => {
    const res = await request(app).post('/api/ai-chat').send(VALID_CHAT);
    expect(Array.isArray(res.body.verifiedFactsUsed)).toBe(true);
  });

  it('suggestedFollowUps is array', async () => {
    const res = await request(app).post('/api/ai-chat').send(VALID_CHAT);
    expect(Array.isArray(res.body.suggestedFollowUps)).toBe(true);
  });

  it('returns 400 for empty message', async () => {
    const res = await request(app).post('/api/ai-chat').send({ message: '' });
    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('error');
  });

  it('returns 400 for message exceeding 1000 chars', async () => {
    const res = await request(app)
      .post('/api/ai-chat')
      .send({ message: 'A'.repeat(1001) });
    expect(res.status).toBe(400);
  });

  it('handles chat history array correctly', async () => {
    const res = await request(app)
      .post('/api/ai-chat')
      .send({
        message: 'What about PM2.5?',
        history: [
          { role: 'user', content: 'Is the air quality bad today?' },
          { role: 'assistant', content: 'Yes, AQI is elevated.' },
        ],
      });
    expect(res.status).toBe(200);
  });

  it('returns 400 for missing message', async () => {
    const res = await request(app).post('/api/ai-chat').send({});
    expect(res.status).toBe(400);
  });
});
