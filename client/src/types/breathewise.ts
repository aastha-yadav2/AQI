export type DataStatus = 'live' | 'delayed' | 'unavailable' | 'demo';
export type DemoScenarioId = 'high_pollution' | 'moderate_pollution' | 'improved_air';
export type ActionCategory = 'CHANGE' | 'AVOID' | 'KEEP';
export type RecommendationSource = 'rules_based' | 'environmentally_informed' | 'ai_personalized';
export type TransportMode = 'walking' | 'cycling' | 'public_transport' | 'shared_transport' | 'private_vehicle';
export type BudgetTier = 'low' | 'moderate' | 'flexible';

export interface EnvironmentalContext {
  location: {
    name: string;
    region?: string;
    country?: string;
    latitude: number;
    longitude: number;
  };
  aqi: number | null;
  aqiCategory: string;
  dominantPollutant: string | null;
  pollutants: {
    pm25: number | null;
    pm10: number | null;
    no2: number | null;
    o3: number | null;
    so2?: number | null;
    co?: number | null;
  };
  weather: {
    temperatureC: number | null;
    apparentTemperatureC?: number | null;
    humidityPercent: number | null;
    windSpeedKmh: number | null;
    conditionLabel: string;
    precipitationMm?: number | null;
    source: string;
    status: DataStatus;
    updatedAt: string;
  };
  hourly: Array<{
    time: string;
    label: string;
    aqi: number | null;
    pm25: number | null;
    temperatureC: number | null;
    windSpeedKmh: number | null;
  }>;
  dataSource: string;
  status: DataStatus;
  isDemo: boolean;
  demoScenarioId?: DemoScenarioId;
  demoBanner?: string;
  lastUpdated: string;
  limitations: string[];
}

export interface UserProfile {
  id: string;
  name: string;
  locationName: string;
  latitude: number;
  longitude: number;
  occupationLifestyle: string;
  dailyRoutine: string;
  outdoorActivities: string[];
  preferredTransport: TransportMode;
  householdSize: number;
  hasChildren: boolean;
  hasElderly: boolean;
  respiratorySensitivity: 'none' | 'mild' | 'sensitive' | 'prefer_not_to_say';
  budget: BudgetTier;
  hasAirPurifier: boolean;
  hasExhaustFan: boolean;
  cookingFuel: 'electric_induction' | 'lpg_gas' | 'solid_biomass' | 'mixed';
  onboardingCompleted: boolean;
}

export interface ActionItem {
  id: string;
  category: ActionCategory;
  action: string;
  reason: string;
  priority: 'high' | 'medium' | 'low';
  sourceType: RecommendationSource;
  domain: 'activity' | 'commute' | 'errand' | 'home';
  completed?: boolean;
}

export interface DailyPlanResponse {
  summary: string;
  conditions: string;
  actions: ActionItem[];
  categories: {
    activityPlanner: ActionItem[];
    commutePlanner: ActionItem[];
    errandPlanner: ActionItem[];
    homeEnvironment: ActionItem[];
  };
  alternativeActivities: string[];
  indoorRecommendations: string[];
  limitations: string[];
  generatedBy: 'gemini_plus_rules' | 'deterministic_rules';
  generatedAt: string;
}

export interface HabitSummary {
  today: string;
  habits: Array<{
    actionId: string;
    actionTitle: string;
    category: ActionCategory;
    date: string;
    completed: boolean;
    updatedAt: string;
  }>;
  actionsCompletedToday: number;
  dailyAdaptationScore: number;
  weeklyCompletedCount: number;
  streakDays: number;
  weeklyProgress: Array<{ day: string; completed: number }>;
}

export interface WhatIfResponse {
  yourPlan: string;
  environmentalContext: string;
  recommendedDecision: string;
  riskLevel: 'low' | 'moderate' | 'elevated' | 'high';
  whyWeRecommendIt: string;
  alternativeOptions: string[];
  whatYouCanDoInstead: string[];
  sourceType: RecommendationSource;
  limitations: string[];
}

export interface IndoorTip {
  id: string;
  title: string;
  detail: string;
  reason: string;
  sourceType: RecommendationSource;
}

export interface IndoorRecommendationsResponse {
  ventilationGuidance: {
    shouldOpenWindows: boolean;
    windowAdvice: string;
    bestWindowTiming: string;
    basedOnOutdoorAqi: number | null;
  };
  level1NoCost: IndoorTip[];
  level2LowCost: IndoorTip[];
  level3Equipment: IndoorTip[];
  limitations: string[];
}

export interface AiChatResponse {
  reply: string;
  reasoning: string;
  verifiedFactsUsed: string[];
  assumptionsOrGaps: string[];
  suggestedFollowUps: string[];
  generatedBy: 'gemini_plus_rules' | 'deterministic_rules';
}

export interface CommunityChallengesData {
  challenges: Array<{
    id: string;
    title: string;
    description: string;
    category: string;
    targetActions: number;
    participantsCount: number;
    communityActionsLogged: number;
    userActionsLogged: number;
    joined: boolean;
    badge: string;
  }>;
  leaderboard: Array<{
    rank: number;
    name: string;
    neighborhood: string;
    actionsLogged: number;
    streak: number;
  }>;
  note: string;
}

export interface WeeklyInsightsData {
  activitiesModified: number;
  actionsCompleted: number;
  mostCommonCondition: string;
  routineAdjustments: string[];
  streakDays: number;
  insightHeadline: string;
  weeklyProgress: Array<{ day: string; completed: number }>;
}
