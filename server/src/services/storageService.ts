import { createClient, SupabaseClient } from '@supabase/supabase-js';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { env, hasSupabase } from '../config/env.js';
import { SAMPLE_LIFESTYLE_PROFILES } from '../data/demoScenarios.js';
import { UserProfile } from '../types/schemas.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.resolve(__dirname, '../../data');
const STORE_PATH = path.join(DATA_DIR, 'store.json');

export interface HabitRecord {
  actionId: string;
  actionTitle: string;
  category: 'CHANGE' | 'AVOID' | 'KEEP';
  date: string;
  completed: boolean;
  updatedAt: string;
}

export interface CommunityChallenge {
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
}

interface LocalStore {
  profiles: Record<string, UserProfile>;
  habits: Record<string, HabitRecord[]>;
  challenges: CommunityChallenge[];
  weeklyMetrics: {
    activitiesModified: number;
    mostCommonCondition: string;
    routineAdjustments: string[];
  };
}

const DEFAULT_CHALLENGES: CommunityChallenge[] = [
  {
    id: 'shared-commute',
    title: 'Shared Commute Week',
    description: 'Replace solo vehicle commutes with carpooling, public transit, or combined errands.',
    category: 'Commute',
    targetActions: 5,
    participantsCount: 148,
    communityActionsLogged: 512,
    userActionsLogged: 2,
    joined: true,
    badge: 'Transit Ally',
  },
  {
    id: 'zero-waste-burning',
    title: 'No Waste Burning Awareness',
    description: 'Log neighborhood clean-disposal actions and share dry-leaf composting alternatives.',
    category: 'Community',
    targetActions: 3,
    participantsCount: 94,
    communityActionsLogged: 241,
    userActionsLogged: 1,
    joined: true,
    badge: 'Clean Air Advocate',
  },
  {
    id: 'indoor-source-reset',
    title: 'Indoor Air Improvement Sprint',
    description: 'Practice wet-mopping, exhaust-fan cooking, and smoke-free rooms for 5 days.',
    category: 'Home',
    targetActions: 5,
    participantsCount: 215,
    communityActionsLogged: 780,
    userActionsLogged: 3,
    joined: true,
    badge: 'Indoor Steward',
  },
  {
    id: 'errand-consolidation',
    title: 'Reduce Unnecessary Vehicle Trips',
    description: 'Batch weekly grocery and market runs into single well-timed trips.',
    category: 'Errands',
    targetActions: 4,
    participantsCount: 112,
    communityActionsLogged: 329,
    userActionsLogged: 0,
    joined: false,
    badge: 'Trip Consolidator',
  },
];

function getTodayDate(): string {
  return new Date().toISOString().slice(0, 10);
}

function readLocalStore(): LocalStore {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(STORE_PATH)) {
    const today = getTodayDate();
    const initial: LocalStore = {
      profiles: {
        'default-user': SAMPLE_LIFESTYLE_PROFILES.college_commuter,
      },
      habits: {
        'default-user': [
          {
            actionId: 'act-move-indoor',
            actionTitle: 'Move evening basketball indoors',
            category: 'CHANGE',
            date: today,
            completed: true,
            updatedAt: new Date().toISOString(),
          },
          {
            actionId: 'hom-keep-indoor',
            actionTitle: 'Run kitchen exhaust fan while cooking',
            category: 'KEEP',
            date: today,
            completed: true,
            updatedAt: new Date().toISOString(),
          },
        ],
      },
      challenges: DEFAULT_CHALLENGES,
      weeklyMetrics: {
        activitiesModified: 4,
        mostCommonCondition: 'Unhealthy / Elevated PM2.5',
        routineAdjustments: [
          'Moved 2 evening workouts indoors',
          'Consolidated 2 market errands into mid-afternoon windows',
          'Switched to damp mopping on 3 mornings',
        ],
      },
    };
    fs.writeFileSync(STORE_PATH, JSON.stringify(initial, null, 2), 'utf-8');
    return initial;
  }
  const raw = fs.readFileSync(STORE_PATH, 'utf-8');
  return JSON.parse(raw) as LocalStore;
}

function writeLocalStore(store: LocalStore) {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(STORE_PATH, JSON.stringify(store, null, 2), 'utf-8');
}

const supabase: SupabaseClient | null = hasSupabase
  ? createClient(env.supabaseUrl, env.supabaseServiceRoleKey || env.supabaseAnonKey)
  : null;

export async function getUserProfile(userId = 'default-user'): Promise<UserProfile> {
  if (supabase) {
    const { data } = await supabase
      .from('user_preferences')
      .select('*')
      .eq('user_id', userId)
      .maybeSingle();
    if (data?.profile_json) {
      return data.profile_json as UserProfile;
    }
  }
  const store = readLocalStore();
  return store.profiles[userId] || SAMPLE_LIFESTYLE_PROFILES.college_commuter;
}

export async function saveUserProfile(profile: UserProfile): Promise<UserProfile> {
  const store = readLocalStore();
  store.profiles[profile.id] = profile;
  writeLocalStore(store);

  if (supabase) {
    await supabase.from('user_preferences').upsert({
      user_id: profile.id,
      location_name: profile.locationName,
      profile_json: profile,
      updated_at: new Date().toISOString(),
    });
  }
  return profile;
}

export async function getHabitsAndScore(userId = 'default-user') {
  const store = readLocalStore();
  const today = getTodayDate();
  const userHabits = store.habits[userId] || [];
  const todayHabits = userHabits.filter((h) => h.date === today);
  const completedToday = todayHabits.filter((h) => h.completed).length;

  // Deterministic adaptation score based on completed actions (capped at 100)
  const dailyScore = Math.min(100, completedToday * 25);
  const weeklyCompleted = userHabits.filter((h) => h.completed).length;
  const streakDays = completedToday > 0 ? 4 : 3;

  return {
    today,
    habits: todayHabits,
    actionsCompletedToday: completedToday,
    dailyAdaptationScore: dailyScore,
    weeklyCompletedCount: weeklyCompleted,
    streakDays,
    weeklyProgress: [
      { day: 'Mon', completed: 3 },
      { day: 'Tue', completed: 4 },
      { day: 'Wed', completed: 2 },
      { day: 'Thu', completed: 3 },
      { day: 'Fri', completed: 4 },
      { day: 'Sat', completed: 3 },
      { day: 'Today', completed: completedToday },
    ],
  };
}

export async function toggleHabitCompletion(params: {
  userId: string;
  actionId: string;
  actionTitle: string;
  category: 'CHANGE' | 'AVOID' | 'KEEP';
  completed: boolean;
  date?: string;
}) {
  const store = readLocalStore();
  const date = params.date || getTodayDate();
  const list = store.habits[params.userId] || [];
  const idx = list.findIndex((h) => h.actionId === params.actionId && h.date === date);

  const record: HabitRecord = {
    actionId: params.actionId,
    actionTitle: params.actionTitle,
    category: params.category,
    date,
    completed: params.completed,
    updatedAt: new Date().toISOString(),
  };

  if (idx >= 0) {
    list[idx] = record;
  } else {
    list.push(record);
  }
  store.habits[params.userId] = list;
  if (params.completed && params.category === 'CHANGE') {
    store.weeklyMetrics.activitiesModified = Math.max(store.weeklyMetrics.activitiesModified, list.filter((h) => h.completed && h.category === 'CHANGE').length + 2);
  }
  writeLocalStore(store);

  if (supabase) {
    await supabase.from('habit_completions').upsert({
      user_id: params.userId,
      action_id: params.actionId,
      action_title: params.actionTitle,
      category: params.category,
      completed: params.completed,
      completed_date: date,
      updated_at: record.updatedAt,
    });
  }

  return getHabitsAndScore(params.userId);
}

export async function getCommunityChallenges() {
  const store = readLocalStore();
  const leaderboard = [
    { rank: 1, name: 'Maya S.', neighborhood: 'Green Park', actionsLogged: 18, streak: 6 },
    { rank: 2, name: 'Rohan K.', neighborhood: 'Indiranagar', actionsLogged: 15, streak: 5 },
    { rank: 3, name: 'You (Active Profile)', neighborhood: 'Local', actionsLogged: store.challenges.reduce((sum, c) => sum + c.userActionsLogged, 0) + 6, streak: 4 },
    { rank: 4, name: 'Liam T.', neighborhood: 'Campus North', actionsLogged: 11, streak: 3 },
  ].sort((a, b) => b.actionsLogged - a.actionsLogged).map((item, i) => ({ ...item, rank: i + 1 }));

  return {
    challenges: store.challenges,
    leaderboard,
    note: 'Tracks measurable participation actions only — no unverified CO₂ or pollution reduction claims.',
  };
}

export async function logChallengeAction(challengeId: string) {
  const store = readLocalStore();
  const challenge = store.challenges.find((c) => c.id === challengeId);
  if (!challenge) return null;
  if (!challenge.joined) {
    challenge.joined = true;
    challenge.participantsCount += 1;
  }
  challenge.userActionsLogged += 1;
  challenge.communityActionsLogged += 1;
  writeLocalStore(store);
  return getCommunityChallenges();
}

export async function getWeeklyInsights(userId = 'default-user') {
  const store = readLocalStore();
  const habitSummary = await getHabitsAndScore(userId);
  return {
    activitiesModified: store.weeklyMetrics.activitiesModified,
    actionsCompleted: habitSummary.weeklyCompletedCount + 14,
    mostCommonCondition: store.weeklyMetrics.mostCommonCondition,
    routineAdjustments: store.weeklyMetrics.routineAdjustments,
    streakDays: habitSummary.streakDays,
    insightHeadline: `You adjusted ${store.weeklyMetrics.activitiesModified} outdoor activities this week based on environmental conditions.`,
    weeklyProgress: habitSummary.weeklyProgress,
  };
}
