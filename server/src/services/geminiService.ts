import { GoogleGenAI } from '@google/genai';
import { z } from 'zod';
import { env, hasGemini } from '../config/env.js';
import {
  AiChatResponse,
  AiChatResponseSchema,
  DailyPlanResponse,
  EnvironmentalContext,
  UserProfile,
  WhatIfRequest,
  WhatIfResponse,
} from '../types/schemas.js';
import {
  buildDeterministicDailyPlan,
  evaluateDeterministicSafety,
  evaluateWhatIfDeterministic,
} from './recommendationService.js';

const aiClient = hasGemini ? new GoogleGenAI({ apiKey: env.geminiApiKey }) : null;

const GeminiDailyOverlaySchema = z.object({
  summary: z.string(),
  personalizedActions: z
    .array(
      z.object({
        id: z.string(),
        action: z.string(),
        reason: z.string(),
      })
    )
    .max(6),
  alternativeActivities: z.array(z.string()).max(4),
});

function extractJson(text: string): unknown {
  const cleaned = text.trim().replace(/^```json\s*/i, '').replace(/```$/i, '').trim();
  return JSON.parse(cleaned);
}

export async function generatePersonalizedDailyPlan(
  envCtx: EnvironmentalContext,
  profile: UserProfile
): Promise<DailyPlanResponse> {
  const basePlan = buildDeterministicDailyPlan(envCtx, profile);
  if (!aiClient) {
    return basePlan;
  }

  const safety = evaluateDeterministicSafety(envCtx, profile);
  const prompt = `You are BreatheWise's Environmental Life Adaptation Engine.
You MUST respect the deterministic safety tier: "${safety.level}".
Never contradict safety guidance, never fabricate AQI/weather numbers, and never make medical diagnoses or guaranteed protection claims.

Environmental Context (verified input):
- Location: ${envCtx.location.name} (${envCtx.isDemo ? 'DEMO SCENARIO' : 'LIVE DATA'})
- AQI: ${envCtx.aqi ?? 'Unavailable'} (${envCtx.aqiCategory})
- Dominant pollutant: ${envCtx.dominantPollutant ?? 'Unknown'}
- PM2.5: ${envCtx.pollutants.pm25 ?? 'N/A'} µg/m³, PM10: ${envCtx.pollutants.pm10 ?? 'N/A'} µg/m³
- Weather: ${envCtx.weather.temperatureC ?? 'N/A'}°C, ${envCtx.weather.conditionLabel}, Wind ${envCtx.weather.windSpeedKmh ?? 'N/A'} km/h
- Best outdoor window: ${safety.bestOutdoorWindow}

User Profile:
- Lifestyle: ${profile.occupationLifestyle}
- Routine: ${profile.dailyRoutine}
- Activities: ${profile.outdoorActivities.join(', ')}
- Preferred transport: ${profile.preferredTransport}
- Household: ${profile.householdSize} people (children: ${profile.hasChildren}, elderly: ${profile.hasElderly})
- Budget: ${profile.budget}, Air purifier: ${profile.hasAirPurifier}, Cooking fuel: ${profile.cookingFuel}

Base actions IDs you may personalize: ${basePlan.actions.map((a) => `${a.id} (${a.category}: ${a.action})`).join(' | ')}

Return ONLY valid JSON matching:
{
  "summary": "2-sentence calm, practical editorial summary tailored to this user's routine and actual environmental numbers",
  "personalizedActions": [
    { "id": "<matching base action id>", "action": "<personalized concise action>", "reason": "<clear explanation referencing the data/context>" }
  ],
  "alternativeActivities": ["<practical alternative 1>", "<practical alternative 2>"]
}`;

  try {
    const response = await aiClient.models.generateContent({
      model: env.geminiModel,
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        temperature: 0.3,
      },
    });

    const parsed = GeminiDailyOverlaySchema.parse(extractJson(response.text || '{}'));
    const overlayMap = new Map(parsed.personalizedActions.map((a) => [a.id, a]));

    const updatedActions = basePlan.actions.map((item) => {
      const ov = overlayMap.get(item.id);
      if (!ov) return item;
      return {
        ...item,
        action: ov.action,
        reason: ov.reason,
        sourceType: 'ai_personalized' as const,
      };
    });

    return {
      ...basePlan,
      summary: parsed.summary,
      actions: updatedActions,
      categories: {
        activityPlanner: updatedActions.filter((a) => a.domain === 'activity'),
        commutePlanner: updatedActions.filter((a) => a.domain === 'commute'),
        errandPlanner: updatedActions.filter((a) => a.domain === 'errand'),
        homeEnvironment: updatedActions.filter((a) => a.domain === 'home'),
      },
      alternativeActivities:
        parsed.alternativeActivities.length > 0
          ? parsed.alternativeActivities
          : basePlan.alternativeActivities,
      generatedBy: 'gemini_plus_rules',
      generatedAt: new Date().toISOString(),
    };
  } catch {
    return basePlan;
  }
}

const GeminiWhatIfOverlaySchema = z.object({
  whyWeRecommendIt: z.string(),
  alternativeOptions: z.array(z.string()).min(1).max(4),
  whatYouCanDoInstead: z.array(z.string()).min(1).max(4),
});

export async function evaluateWhatIfWithAi(
  req: WhatIfRequest,
  envCtx: EnvironmentalContext,
  profile: UserProfile
): Promise<WhatIfResponse> {
  const base = evaluateWhatIfDeterministic(req, envCtx, profile);
  if (!aiClient) return base;

  const prompt = `You are BreatheWise's What-If Planner.
Deterministic decision already computed: "${base.recommendedDecision}" (riskLevel: "${base.riskLevel}").
Do NOT change the decision or invent numbers. Personalize the explanation and practical alternatives.

Plan: ${base.yourPlan}
Environment: ${base.environmentalContext}
User Budget: ${profile.budget}, Household: children=${profile.hasChildren}, elderly=${profile.hasElderly}, sensitivity=${profile.respiratorySensitivity}.

Return ONLY valid JSON:
{
  "whyWeRecommendIt": "2-3 concise sentences explaining why based on AQI, weather, duration, and user context.",
  "alternativeOptions": ["option 1", "option 2"],
  "whatYouCanDoInstead": ["practical substitute 1", "practical substitute 2"]
}`;

  try {
    const response = await aiClient.models.generateContent({
      model: env.geminiModel,
      contents: prompt,
      config: { responseMimeType: 'application/json', temperature: 0.3 },
    });
    const parsed = GeminiWhatIfOverlaySchema.parse(extractJson(response.text || '{}'));
    return {
      ...base,
      whyWeRecommendIt: parsed.whyWeRecommendIt,
      alternativeOptions: parsed.alternativeOptions,
      whatYouCanDoInstead: parsed.whatYouCanDoInstead,
      sourceType: 'ai_personalized',
    };
  } catch {
    return base;
  }
}

export async function generateAirAssistantReply(params: {
  message: string;
  history: Array<{ role: 'user' | 'assistant'; content: string }>;
  envCtx: EnvironmentalContext;
  profile: UserProfile;
  dailyPlanSummary?: string;
}): Promise<AiChatResponse> {
  const { message, history, envCtx, profile, dailyPlanSummary } = params;
  const safety = evaluateDeterministicSafety(envCtx, profile);

  if (aiClient) {
    const systemPrompt = `You are "Ask BreatheWise", a calm, practical environmental lifestyle assistant.
Rules:
- Explain reasoning clearly.
- Distinguish verified data from assumptions.
- Never make medical diagnoses or guaranteed protection claims.
- Never fabricate environmental readings.
- Avoid alarming or frightening language.

Verified Environmental Context:
- Location: ${envCtx.location.name} (${envCtx.isDemo ? 'DEMO SCENARIO' : 'LIVE DATA'})
- AQI: ${envCtx.aqi ?? 'Unavailable'} (${envCtx.aqiCategory})
- PM2.5: ${envCtx.pollutants.pm25 ?? 'N/A'} µg/m³, PM10: ${envCtx.pollutants.pm10 ?? 'N/A'} µg/m³, NO2: ${envCtx.pollutants.no2 ?? 'N/A'} µg/m³
- Weather: ${envCtx.weather.temperatureC ?? 'N/A'}°C, ${envCtx.weather.conditionLabel}, Wind ${envCtx.weather.windSpeedKmh ?? 'N/A'} km/h
- Safety Tier: ${safety.level}
- Best Window: ${safety.bestOutdoorWindow}

User Profile:
- Lifestyle: ${profile.occupationLifestyle}
- Routine: ${profile.dailyRoutine}
- Budget: ${profile.budget}, Purifier: ${profile.hasAirPurifier}, Cooking: ${profile.cookingFuel}
- Household: size ${profile.householdSize}, children=${profile.hasChildren}, elderly=${profile.hasElderly}, sensitivity=${profile.respiratorySensitivity}
${dailyPlanSummary ? `- Today's Plan Summary: ${dailyPlanSummary}` : ''}

Return ONLY valid JSON:
{
  "reply": "Clear, friendly, practical answer (3-5 sentences).",
  "reasoning": "1-2 sentences explaining how AQI, weather, and user context led to this advice.",
  "verifiedFactsUsed": ["fact 1", "fact 2"],
  "assumptionsOrGaps": ["assumption or data limitation"],
  "suggestedFollowUps": ["short follow-up question 1", "short follow-up question 2"],
  "generatedBy": "gemini_plus_rules"
}`;

    const conversationText = history
      .slice(-6)
      .map((h) => `${h.role === 'user' ? 'User' : 'Assistant'}: ${h.content}`)
      .join('\n');

    try {
      const response = await aiClient.models.generateContent({
        model: env.geminiModel,
        contents: `${systemPrompt}\n\nConversation:\n${conversationText}\nUser: ${message}`,
        config: { responseMimeType: 'application/json', temperature: 0.35 },
      });
      const parsed = AiChatResponseSchema.parse(extractJson(response.text || '{}'));
      return parsed;
    } catch {
      // Fall through to deterministic assistant
    }
  }

  // Deterministic contextual assistant fallback
  const q = message.toLowerCase();
  const aqiStr = envCtx.aqi !== null ? `AQI ${envCtx.aqi} (${envCtx.aqiCategory})` : 'AQI unavailable';
  const windStr =
    envCtx.weather.windSpeedKmh !== null ? `${envCtx.weather.windSpeedKmh} km/h wind` : 'wind unknown';

  let reply = '';
  let reasoning = '';
  if (q.includes('window') || q.includes('ventilat')) {
    const shouldOpen = envCtx.aqi !== null && envCtx.aqi <= 100;
    reply = shouldOpen
      ? `Yes, you can open windows for 20–30 minutes of cross-ventilation today since ${envCtx.location.name} is at ${aqiStr}. This helps clear indoor cooking humidity and dust.`
      : `Keep windows mostly closed right now because outdoor air is ${aqiStr}. If you need fresh air, open them briefly (10–15 minutes) during ${safety.bestOutdoorWindow} and use damp dusting indoors.`;
    reasoning = `Ventilation timing is matched against outdoor AQI (${envCtx.aqi ?? 'unavailable'}) so you don't pull higher outdoor particulates inside.`;
  } else if (q.includes('budget') || q.includes('purifier') || q.includes('room')) {
    reply = `On a ${profile.budget} budget without relying on expensive equipment, focus on three high-impact habits: wet-mop instead of dry sweeping, cover pots and run your exhaust fan while cooking, and keep windows closed during peak haze hours. Avoid indoor incense or smoke, and place a damp door-draft stopper at exterior gaps.`;
    reasoning = `Indoor particles often come from cooking, resuspended dust, and outdoor infiltration; low-cost source control addresses all three.`;
  } else if (q.includes('walk') || q.includes('commut') || q.includes('college')) {
    reply =
      safety.level === 'high'
        ? `At ${aqiStr} with ${windStr}, walking long distances along busy roads will increase your exposure. If possible, take enclosed public or shared transit today, or choose quieter side streets and keep the walk brisk and short.`
        : `With ${aqiStr}, commuting is manageable—prefer side streets away from heavy traffic peaks if walking, and avoid waiting right beside idling vehicles.`;
    reasoning = `Commute guidance balances your ${profile.preferredTransport.replace(/_/g, ' ')} preference with current ${aqiStr} and roadside dispersion.`;
  } else if (q.includes('basketball') || q.includes('run') || q.includes('play') || q.includes('exercise')) {
    reply =
      safety.level === 'high'
        ? `Today's ${aqiStr} is not ideal for vigorous outdoor sports like basketball or running. Moving to an indoor court or doing a 30–40 minute indoor mobility/strength session avoids heavy particulate inhalation.`
        : safety.level === 'elevated'
          ? `You can still be active, but shift your session to ${safety.bestOutdoorWindow} and trim high-intensity sprints by about 25–30% at ${aqiStr}.`
          : `Conditions look good at ${aqiStr} (${windStr}). You can go ahead with your outdoor session as planned.`;
    reasoning = `Vigorous exercise increases breathing volume significantly, so intensity and timing are adjusted to ${aqiStr}.`;
  } else {
    reply = `In ${envCtx.location.name}, current conditions are ${aqiStr} with ${windStr}. Based on your routine (${profile.occupationLifestyle}), prioritize ${safety.level === 'high' ? 'indoor exercise, consolidated errands, and closed-window dust control' : safety.level === 'elevated' ? `shifting outdoor plans toward ${safety.bestOutdoorWindow} and avoiding busy roads` : 'your normal outdoor routine and brief home cross-ventilation'}.`;
    reasoning = `Combined current ${aqiStr}, weather (${envCtx.weather.conditionLabel}), and your ${profile.budget}-budget household profile.`;
  }

  return {
    reply,
    reasoning,
    verifiedFactsUsed: [
      `Location: ${envCtx.location.name} (${envCtx.isDemo ? 'Demo scenario' : 'Live data'})`,
      `Air quality: ${aqiStr}`,
      `Weather: ${envCtx.weather.temperatureC ?? '--'}°C, ${envCtx.weather.conditionLabel}, ${windStr}`,
    ],
    assumptionsOrGaps: [
      ...envCtx.limitations,
      !aiClient
        ? 'Generated via BreatheWise deterministic rules engine (add GEMINI_API_KEY in .env for live Gemini synthesis).'
        : 'Indoor pollutant levels are estimated from your profile rather than an indoor sensor.',
    ],
    suggestedFollowUps: [
      'Should I open my windows right now?',
      'How can I protect myself on a low budget?',
      'Is walking to college a good idea today?',
    ],
    generatedBy: 'deterministic_rules',
  };
}
