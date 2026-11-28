import { Router } from 'express';
import { z } from 'zod';
import { hasGemini, hasSupabase } from '../config/env.js';
import { SAMPLE_LIFESTYLE_PROFILES } from '../data/demoScenarios.js';
import { fetchLiveEnvironment, searchLocations } from '../services/environmentService.js';
import {
  evaluateWhatIfWithAi,
  generateAirAssistantReply,
  generatePersonalizedDailyPlan,
} from '../services/geminiService.js';
import { buildIndoorRecommendations } from '../services/recommendationService.js';
import {
  getCommunityChallenges,
  getHabitsAndScore,
  getUserProfile,
  getWeeklyInsights,
  logChallengeAction,
  saveUserProfile,
  toggleHabitCompletion,
} from '../services/storageService.js';
import {
  AiChatRequestSchema,
  ChallengeJoinRequestSchema,
  DemoScenarioIdSchema,
  EnvironmentalContextSchema,
  HabitToggleRequestSchema,
  IndoorAssessmentRequestSchema,
  UserProfileSchema,
  WhatIfRequestSchema,
} from '../types/schemas.js';

export const apiRouter = Router();

apiRouter.get('/health', (_req, res) => {
  res.json({
    ok: true,
    service: 'breathewise-api',
    aiMode: hasGemini ? 'gemini_plus_rules' : 'deterministic_rules',
    databaseMode: hasSupabase ? 'supabase' : 'local_json_store',
    timestamp: new Date().toISOString(),
  });
});

apiRouter.get('/locations/search', async (req, res) => {
  const q = String(req.query.q || '').trim();
  if (!q) {
    res.json({ results: [] });
    return;
  }
  const results = await searchLocations(q);
  res.json({ results });
});

apiRouter.get('/environment', async (req, res) => {
  const lat = Number(req.query.lat ?? 28.6139);
  const lon = Number(req.query.lon ?? 77.209);
  const name = req.query.name ? String(req.query.name) : undefined;
  const forceDemo = req.query.demo === 'true';
  const scenarioParse = DemoScenarioIdSchema.safeParse(req.query.scenario);
  const demoScenario = scenarioParse.success ? scenarioParse.data : 'high_pollution';

  const context = await fetchLiveEnvironment({
    latitude: Number.isFinite(lat) ? lat : 28.6139,
    longitude: Number.isFinite(lon) ? lon : 77.209,
    locationName: name,
    demoScenario,
    forceDemo,
  });

  res.json(context);
});

apiRouter.get('/weather', async (req, res) => {
  const lat = Number(req.query.lat ?? 28.6139);
  const lon = Number(req.query.lon ?? 77.209);
  const forceDemo = req.query.demo === 'true';
  const scenarioParse = DemoScenarioIdSchema.safeParse(req.query.scenario);
  const envCtx = await fetchLiveEnvironment({
    latitude: Number.isFinite(lat) ? lat : 28.6139,
    longitude: Number.isFinite(lon) ? lon : 77.209,
    demoScenario: scenarioParse.success ? scenarioParse.data : 'high_pollution',
    forceDemo,
  });
  res.json({
    location: envCtx.location,
    weather: envCtx.weather,
    isDemo: envCtx.isDemo,
  });
});

apiRouter.get('/profile', async (req, res) => {
  const userId = String(req.query.userId || 'default-user');
  const profile = await getUserProfile(userId);
  res.json(profile);
});

apiRouter.put('/profile', async (req, res) => {
  const parsed = UserProfileSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid profile payload', details: parsed.error.flatten() });
    return;
  }
  const saved = await saveUserProfile(parsed.data);
  res.json(saved);
});

apiRouter.get('/profiles/presets', (_req, res) => {
  res.json({ presets: SAMPLE_LIFESTYLE_PROFILES });
});

const DailyPlanInputSchema = z.object({
  environment: EnvironmentalContextSchema.optional(),
  profile: UserProfileSchema.optional(),
  demoScenario: DemoScenarioIdSchema.optional(),
  forceDemo: z.boolean().optional(),
});

apiRouter.post('/daily-plan', async (req, res) => {
  const parsed = DailyPlanInputSchema.safeParse(req.body || {});
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid daily plan request', details: parsed.error.flatten() });
    return;
  }
  const profile = parsed.data.profile || (await getUserProfile('default-user'));
  const envCtx =
    parsed.data.environment ||
    (await fetchLiveEnvironment({
      latitude: profile.latitude,
      longitude: profile.longitude,
      locationName: profile.locationName,
      demoScenario: parsed.data.demoScenario,
      forceDemo: parsed.data.forceDemo,
    }));

  const plan = await generatePersonalizedDailyPlan(envCtx, profile);
  res.json(plan);
});

apiRouter.post('/what-if', async (req, res) => {
  const parsed = WhatIfRequestSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid What-If request', details: parsed.error.flatten() });
    return;
  }
  const profile = parsed.data.profile || (await getUserProfile('default-user'));
  const envCtx =
    parsed.data.environment ||
    (await fetchLiveEnvironment({
      latitude: profile.latitude,
      longitude: profile.longitude,
      locationName: profile.locationName,
    }));

  const result = await evaluateWhatIfWithAi(parsed.data, envCtx, profile);
  res.json(result);
});

apiRouter.post('/ai-chat', async (req, res) => {
  const parsed = AiChatRequestSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid AI chat request', details: parsed.error.flatten() });
    return;
  }
  const profile = parsed.data.profile || (await getUserProfile('default-user'));
  const envCtx =
    parsed.data.environment ||
    (await fetchLiveEnvironment({
      latitude: profile.latitude,
      longitude: profile.longitude,
      locationName: profile.locationName,
    }));

  const reply = await generateAirAssistantReply({
    message: parsed.data.message,
    history: parsed.data.history,
    envCtx,
    profile,
    dailyPlanSummary: parsed.data.dailyPlanSummary,
  });
  res.json(reply);
});

apiRouter.get('/indoor-recommendations', async (req, res) => {
  const profile = await getUserProfile('default-user');
  const outdoorAqi = req.query.aqi !== undefined ? Number(req.query.aqi) : null;
  const rec = buildIndoorRecommendations({
    homeType: 'apartment',
    roomSizeSqFt: 180,
    ventilationAvailability: 'single_window',
    hasAirPurifier: profile.hasAirPurifier,
    cookingFuel: profile.cookingFuel,
    indoorSmokingExposure: false,
    budget: profile.budget,
    householdMembers: profile.householdSize,
    hasSensitiveMembers: profile.hasChildren || profile.hasElderly || profile.respiratorySensitivity !== 'none',
    outdoorAqi: Number.isFinite(outdoorAqi) ? outdoorAqi : null,
  });
  res.json(rec);
});

apiRouter.post('/indoor-recommendations', (req, res) => {
  const parsed = IndoorAssessmentRequestSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid indoor assessment', details: parsed.error.flatten() });
    return;
  }
  const rec = buildIndoorRecommendations(parsed.data);
  res.json(rec);
});

apiRouter.get('/habits', async (req, res) => {
  const userId = String(req.query.userId || 'default-user');
  const summary = await getHabitsAndScore(userId);
  res.json(summary);
});

apiRouter.post('/habits/toggle', async (req, res) => {
  const parsed = HabitToggleRequestSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid habit toggle request', details: parsed.error.flatten() });
    return;
  }
  const summary = await toggleHabitCompletion(parsed.data);
  res.json(summary);
});

apiRouter.get('/weekly-insights', async (req, res) => {
  const userId = String(req.query.userId || 'default-user');
  const insights = await getWeeklyInsights(userId);
  res.json(insights);
});

apiRouter.get('/community-challenges', async (_req, res) => {
  const data = await getCommunityChallenges();
  res.json(data);
});

apiRouter.post('/community-challenges/action', async (req, res) => {
  const parsed = ChallengeJoinRequestSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid challenge action request', details: parsed.error.flatten() });
    return;
  }
  const updated = await logChallengeAction(parsed.data.challengeId);
  if (!updated) {
    res.status(404).json({ error: 'Challenge not found' });
    return;
  }
  res.json(updated);
});
