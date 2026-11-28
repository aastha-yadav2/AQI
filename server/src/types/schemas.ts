import { z } from 'zod';

export const DataStatusSchema = z.enum(['live', 'delayed', 'unavailable', 'demo']);
export type DataStatus = z.infer<typeof DataStatusSchema>;

export const AqiCategorySchema = z.enum([
  'Good',
  'Moderate',
  'Unhealthy for Sensitive Groups',
  'Unhealthy',
  'Very Unhealthy',
  'Hazardous',
  'Unavailable',
]);
export type AqiCategory = z.infer<typeof AqiCategorySchema>;

export const DemoScenarioIdSchema = z.enum([
  'high_pollution',
  'moderate_pollution',
  'improved_air',
]);
export type DemoScenarioId = z.infer<typeof DemoScenarioIdSchema>;

export const PollutantsSchema = z.object({
  pm25: z.number().nullable(),
  pm10: z.number().nullable(),
  no2: z.number().nullable(),
  o3: z.number().nullable(),
  so2: z.number().nullable().optional(),
  co: z.number().nullable().optional(),
});

export const WeatherSchema = z.object({
  temperatureC: z.number().nullable(),
  apparentTemperatureC: z.number().nullable().optional(),
  humidityPercent: z.number().nullable(),
  windSpeedKmh: z.number().nullable(),
  windDirectionDeg: z.number().nullable().optional(),
  conditionLabel: z.string(),
  precipitationMm: z.number().nullable().optional(),
  source: z.string(),
  status: DataStatusSchema,
  updatedAt: z.string(),
});

export const HourlyPointSchema = z.object({
  time: z.string(),
  label: z.string(),
  aqi: z.number().nullable(),
  pm25: z.number().nullable(),
  temperatureC: z.number().nullable(),
  windSpeedKmh: z.number().nullable(),
});

export const EnvironmentalContextSchema = z.object({
  location: z.object({
    name: z.string(),
    region: z.string().optional(),
    country: z.string().optional(),
    latitude: z.number(),
    longitude: z.number(),
  }),
  aqi: z.number().nullable(),
  aqiCategory: AqiCategorySchema,
  dominantPollutant: z.string().nullable(),
  pollutants: PollutantsSchema,
  weather: WeatherSchema,
  hourly: z.array(HourlyPointSchema),
  dataSource: z.string(),
  status: DataStatusSchema,
  isDemo: z.boolean(),
  demoScenarioId: DemoScenarioIdSchema.optional(),
  demoBanner: z.string().optional(),
  lastUpdated: z.string(),
  limitations: z.array(z.string()),
});
export type EnvironmentalContext = z.infer<typeof EnvironmentalContextSchema>;

export const BudgetTierSchema = z.enum(['low', 'moderate', 'flexible']);
export const TransportModeSchema = z.enum([
  'walking',
  'cycling',
  'public_transport',
  'shared_transport',
  'private_vehicle',
]);

export const UserProfileSchema = z.object({
  id: z.string().default('default-user'),
  name: z.string().min(1).max(80).default('Alex Rivera'),
  locationName: z.string().default('New Delhi, India'),
  latitude: z.number().default(28.6139),
  longitude: z.number().default(77.209),
  occupationLifestyle: z.string().default('College student & evening runner'),
  dailyRoutine: z.string().default('Morning commute at 8:30 AM, classes until 4 PM, outdoor exercise around 6 PM'),
  outdoorActivities: z.array(z.string()).default(['Running', 'Basketball', 'Walking']),
  preferredTransport: TransportModeSchema.default('public_transport'),
  householdSize: z.number().int().min(1).max(20).default(3),
  hasChildren: z.boolean().default(false),
  hasElderly: z.boolean().default(false),
  respiratorySensitivity: z.enum(['none', 'mild', 'sensitive', 'prefer_not_to_say']).default('none'),
  budget: BudgetTierSchema.default('low'),
  hasAirPurifier: z.boolean().default(false),
  hasExhaustFan: z.boolean().default(true),
  cookingFuel: z.enum(['electric_induction', 'lpg_gas', 'solid_biomass', 'mixed']).default('lpg_gas'),
  onboardingCompleted: z.boolean().default(true),
});
export type UserProfile = z.infer<typeof UserProfileSchema>;

export const RecommendationSourceSchema = z.enum([
  'rules_based',
  'environmentally_informed',
  'ai_personalized',
]);

export const ActionCategorySchema = z.enum(['CHANGE', 'AVOID', 'KEEP']);

export const ActionItemSchema = z.object({
  id: z.string(),
  category: ActionCategorySchema,
  action: z.string(),
  reason: z.string(),
  priority: z.enum(['high', 'medium', 'low']),
  sourceType: RecommendationSourceSchema,
  domain: z.enum(['activity', 'commute', 'errand', 'home']),
  completed: z.boolean().optional(),
});
export type ActionItem = z.infer<typeof ActionItemSchema>;

export const DailyPlanResponseSchema = z.object({
  summary: z.string(),
  conditions: z.string(),
  actions: z.array(ActionItemSchema),
  categories: z.object({
    activityPlanner: z.array(ActionItemSchema),
    commutePlanner: z.array(ActionItemSchema),
    errandPlanner: z.array(ActionItemSchema),
    homeEnvironment: z.array(ActionItemSchema),
  }),
  alternativeActivities: z.array(z.string()),
  indoorRecommendations: z.array(z.string()),
  limitations: z.array(z.string()),
  generatedBy: z.enum(['gemini_plus_rules', 'deterministic_rules']),
  generatedAt: z.string(),
});
export type DailyPlanResponse = z.infer<typeof DailyPlanResponseSchema>;

export const WhatIfRequestSchema = z.object({
  activity: z.string().min(2).max(200),
  plannedTime: z.string().min(1).max(60),
  durationMinutes: z.number().int().min(5).max(720),
  location: z.string().min(1).max(120),
  transportMode: TransportModeSchema,
  environment: EnvironmentalContextSchema.optional(),
  profile: UserProfileSchema.optional(),
});
export type WhatIfRequest = z.infer<typeof WhatIfRequestSchema>;

export const WhatIfDecisionSchema = z.enum([
  'Proceed with current plan',
  'Modify the activity',
  'Change timing',
  'Choose an alternative location',
  'Reduce duration',
  'Consider an indoor alternative',
]);

export const WhatIfResponseSchema = z.object({
  yourPlan: z.string(),
  environmentalContext: z.string(),
  recommendedDecision: WhatIfDecisionSchema,
  riskLevel: z.enum(['low', 'moderate', 'elevated', 'high']),
  whyWeRecommendIt: z.string(),
  alternativeOptions: z.array(z.string()),
  whatYouCanDoInstead: z.array(z.string()),
  sourceType: RecommendationSourceSchema,
  limitations: z.array(z.string()),
});
export type WhatIfResponse = z.infer<typeof WhatIfResponseSchema>;

export const IndoorAssessmentRequestSchema = z.object({
  homeType: z.enum(['apartment', 'independent_house', 'shared_room', 'hostel_dorm']),
  roomSizeSqFt: z.number().int().min(50).max(5000),
  ventilationAvailability: z.enum(['cross_ventilation', 'single_window', 'limited_mechanical']),
  hasAirPurifier: z.boolean(),
  cookingFuel: z.enum(['electric_induction', 'lpg_gas', 'solid_biomass', 'mixed']),
  indoorSmokingExposure: z.boolean(),
  budget: BudgetTierSchema,
  householdMembers: z.number().int().min(1).max(20),
  hasSensitiveMembers: z.boolean().default(false),
  outdoorAqi: z.number().nullable().optional(),
});
export type IndoorAssessmentRequest = z.infer<typeof IndoorAssessmentRequestSchema>;

export const IndoorTipSchema = z.object({
  id: z.string(),
  title: z.string(),
  detail: z.string(),
  reason: z.string(),
  sourceType: RecommendationSourceSchema,
});

export const IndoorRecommendationsResponseSchema = z.object({
  ventilationGuidance: z.object({
    shouldOpenWindows: z.boolean(),
    windowAdvice: z.string(),
    bestWindowTiming: z.string(),
    basedOnOutdoorAqi: z.number().nullable(),
  }),
  level1NoCost: z.array(IndoorTipSchema),
  level2LowCost: z.array(IndoorTipSchema),
  level3Equipment: z.array(IndoorTipSchema),
  limitations: z.array(z.string()),
});
export type IndoorRecommendationsResponse = z.infer<typeof IndoorRecommendationsResponseSchema>;

export const ChatMessageSchema = z.object({
  role: z.enum(['user', 'assistant']),
  content: z.string(),
});

export const AiChatRequestSchema = z.object({
  message: z.string().min(1).max(1000),
  history: z.array(ChatMessageSchema).max(12).default([]),
  environment: EnvironmentalContextSchema.optional(),
  profile: UserProfileSchema.optional(),
  dailyPlanSummary: z.string().optional(),
});

export const AiChatResponseSchema = z.object({
  reply: z.string(),
  reasoning: z.string(),
  verifiedFactsUsed: z.array(z.string()),
  assumptionsOrGaps: z.array(z.string()),
  suggestedFollowUps: z.array(z.string()),
  generatedBy: z.enum(['gemini_plus_rules', 'deterministic_rules']),
});
export type AiChatResponse = z.infer<typeof AiChatResponseSchema>;

export const HabitToggleRequestSchema = z.object({
  userId: z.string().default('default-user'),
  actionId: z.string(),
  actionTitle: z.string(),
  category: ActionCategorySchema,
  completed: z.boolean(),
  date: z.string().optional(),
});

export const ChallengeJoinRequestSchema = z.object({
  userId: z.string().default('default-user'),
  challengeId: z.string(),
  actionNote: z.string().optional(),
});
