import type {
  ActionCategory,
  AiChatResponse,
  CommunityChallengesData,
  DailyPlanResponse,
  DemoScenarioId,
  EnvironmentalContext,
  HabitSummary,
  IndoorRecommendationsResponse,
  TransportMode,
  UserProfile,
  WeeklyInsightsData,
  WhatIfResponse,
} from '@/types/breathewise';

const DEFAULT_PROD_API_ORIGIN = 'https://aqi-1pax.onrender.com';

export function resolveApiBaseUrl(): string {
  const configured = import.meta.env.VITE_API_URL?.trim();
  if (configured) {
    const cleaned = configured.replace(/\/+$/, '');
    return cleaned.endsWith('/api') ? cleaned : `${cleaned}/api`;
  }
  if (import.meta.env.DEV) {
    return '/api';
  }
  return `${DEFAULT_PROD_API_ORIGIN}/api`;
}

const API_BASE = resolveApiBaseUrl();

async function requestJson<T>(url: string, options?: RequestInit): Promise<T> {
  const path = url.startsWith('/') ? url : `/${url}`;
  let res: Response;
  try {
    res = await fetch(`${API_BASE}${path}`, {
      headers: { 'Content-Type': 'application/json' },
      ...options,
    });
  } catch (err) {
    throw new Error(
      err instanceof Error
        ? `Network error reaching BreatheWise API: ${err.message}`
        : 'Network error reaching BreatheWise API'
    );
  }
  if (!res.ok) {
    const errorBody: unknown = await res.json().catch(() => null);
    const message =
      typeof errorBody === 'object' &&
      errorBody !== null &&
      'error' in errorBody &&
      typeof errorBody.error === 'string'
        ? errorBody.error
        : `Request failed (${res.status})`;
    throw new Error(message);
  }
  return res.json() as Promise<T>;
}

export const api = {
  searchLocations(q: string) {
    return requestJson<{
      results: Array<{
        id: string;
        name: string;
        region: string;
        country: string;
        label: string;
        latitude: number;
        longitude: number;
      }>;
    }>(`/locations/search?q=${encodeURIComponent(q)}`);
  },

  getEnvironment(params: {
    lat: number;
    lon: number;
    name?: string;
    demo?: boolean;
    scenario?: DemoScenarioId;
  }) {
    const qs = new URLSearchParams({
      lat: String(params.lat),
      lon: String(params.lon),
      demo: String(Boolean(params.demo)),
    });
    if (params.name) qs.set('name', params.name);
    if (params.scenario) qs.set('scenario', params.scenario);
    return requestJson<EnvironmentalContext>(`/environment?${qs.toString()}`);
  },

  getProfile() {
    return requestJson<UserProfile>('/profile');
  },

  saveProfile(profile: UserProfile) {
    return requestJson<UserProfile>('/profile', {
      method: 'PUT',
      body: JSON.stringify(profile),
    });
  },

  getProfilePresets() {
    return requestJson<{ presets: Record<string, UserProfile> }>('/profiles/presets');
  },

  generateDailyPlan(payload: {
    environment?: EnvironmentalContext;
    profile?: UserProfile;
    demoScenario?: DemoScenarioId;
    forceDemo?: boolean;
  }) {
    return requestJson<DailyPlanResponse>('/daily-plan', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  evaluateWhatIf(payload: {
    activity: string;
    plannedTime: string;
    durationMinutes: number;
    location: string;
    transportMode: TransportMode;
    environment?: EnvironmentalContext;
    profile?: UserProfile;
  }) {
    return requestJson<WhatIfResponse>('/what-if', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  sendAiChat(payload: {
    message: string;
    history: Array<{ role: 'user' | 'assistant'; content: string }>;
    environment?: EnvironmentalContext;
    profile?: UserProfile;
    dailyPlanSummary?: string;
  }) {
    return requestJson<AiChatResponse>('/ai-chat', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  getIndoorRecommendations(payload: {
    homeType: 'apartment' | 'independent_house' | 'shared_room' | 'hostel_dorm';
    roomSizeSqFt: number;
    ventilationAvailability: 'cross_ventilation' | 'single_window' | 'limited_mechanical';
    hasAirPurifier: boolean;
    cookingFuel: 'electric_induction' | 'lpg_gas' | 'solid_biomass' | 'mixed';
    indoorSmokingExposure: boolean;
    budget: 'low' | 'moderate' | 'flexible';
    householdMembers: number;
    hasSensitiveMembers: boolean;
    outdoorAqi: number | null;
  }) {
    return requestJson<IndoorRecommendationsResponse>('/indoor-recommendations', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  getHabits() {
    return requestJson<HabitSummary>('/habits');
  },

  toggleHabit(payload: {
    actionId: string;
    actionTitle: string;
    category: ActionCategory;
    completed: boolean;
  }) {
    return requestJson<HabitSummary>('/habits/toggle', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  getWeeklyInsights() {
    return requestJson<WeeklyInsightsData>('/weekly-insights');
  },

  getCommunityChallenges() {
    return requestJson<CommunityChallengesData>('/community-challenges');
  },

  logChallengeAction(challengeId: string) {
    return requestJson<CommunityChallengesData>('/community-challenges/action', {
      method: 'POST',
      body: JSON.stringify({ challengeId }),
    });
  },
};
