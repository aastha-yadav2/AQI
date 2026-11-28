import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api } from '@/lib/api';
import type {
  ActionCategory,
  DailyPlanResponse,
  DemoScenarioId,
  EnvironmentalContext,
  HabitSummary,
  UserProfile,
} from '@/types/breathewise';

interface BreatheWiseContextValue {
  environment: EnvironmentalContext | null;
  profile: UserProfile | null;
  dailyPlan: DailyPlanResponse | null;
  habits: HabitSummary | null;
  loadingEnv: boolean;
  loadingPlan: boolean;
  error: string | null;
  demoMode: boolean;
  demoScenario: DemoScenarioId;
  setDemoMode: (enabled: boolean) => void;
  setDemoScenario: (scenario: DemoScenarioId) => void;
  selectLocation: (lat: number, lon: number, name: string) => Promise<void>;
  useCurrentLocation: () => void;
  refreshAll: () => Promise<void>;
  updateProfile: (next: UserProfile) => Promise<void>;
  toggleHabit: (
    actionId: string,
    actionTitle: string,
    category: ActionCategory,
    completed: boolean
  ) => Promise<void>;
}

const BreatheWiseContext = createContext<BreatheWiseContextValue | null>(null);

export function BreatheWiseProvider({ children }: { children: React.ReactNode }) {
  const [environment, setEnvironment] = useState<EnvironmentalContext | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [dailyPlan, setDailyPlan] = useState<DailyPlanResponse | null>(null);
  const [habits, setHabits] = useState<HabitSummary | null>(null);
  const [loadingEnv, setLoadingEnv] = useState(true);
  const [loadingPlan, setLoadingPlan] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [demoMode, setDemoModeState] = useState(false);
  const [demoScenario, setDemoScenarioState] = useState<DemoScenarioId>('high_pollution');

  const loadPlanFor = useCallback(async (envCtx: EnvironmentalContext, prof: UserProfile) => {
    setLoadingPlan(true);
    try {
      const plan = await api.generateDailyPlan({
        environment: envCtx,
        profile: prof,
      });
      setDailyPlan(plan);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate daily plan');
    } finally {
      setLoadingPlan(false);
    }
  }, []);

  const refreshAll = useCallback(async () => {
    setLoadingEnv(true);
    setError(null);
    try {
      const [prof, habitSummary] = await Promise.all([api.getProfile(), api.getHabits()]);
      setProfile(prof);
      setHabits(habitSummary);

      const envCtx = await api.getEnvironment({
        lat: prof.latitude,
        lon: prof.longitude,
        name: prof.locationName,
        demo: demoMode,
        scenario: demoScenario,
      });
      setEnvironment(envCtx);
      setLoadingEnv(false);
      await loadPlanFor(envCtx, prof);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load BreatheWise data');
      setLoadingEnv(false);
      setLoadingPlan(false);
    }
  }, [demoMode, demoScenario, loadPlanFor]);

  useEffect(() => {
    void refreshAll();
  }, [refreshAll]);

  const setDemoMode = useCallback((enabled: boolean) => {
    setDemoModeState(enabled);
  }, []);

  const setDemoScenario = useCallback((scenario: DemoScenarioId) => {
    setDemoScenarioState(scenario);
    setDemoModeState(true);
  }, []);

  const selectLocation = useCallback(
    async (lat: number, lon: number, name: string) => {
      if (!profile) return;
      setDemoModeState(false);
      setLoadingEnv(true);
      try {
        const updatedProfile = await api.saveProfile({
          ...profile,
          latitude: lat,
          longitude: lon,
          locationName: name,
        });
        setProfile(updatedProfile);
        const envCtx = await api.getEnvironment({ lat, lon, name, demo: false });
        setEnvironment(envCtx);
        setLoadingEnv(false);
        await loadPlanFor(envCtx, updatedProfile);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Location update failed');
        setLoadingEnv(false);
      }
    },
    [profile, loadPlanFor]
  );

  const useCurrentLocation = useCallback(() => {
    if (!navigator.geolocation) {
      setError('Geolocation is not supported by your browser.');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        void selectLocation(
          Number(pos.coords.latitude.toFixed(4)),
          Number(pos.coords.longitude.toFixed(4)),
          'Current Location'
        );
      },
      () => {
        setError('Location permission denied. You can search for a city or use Demo Mode.');
      },
      { timeout: 8000 }
    );
  }, [selectLocation]);

  const updateProfile = useCallback(
    async (next: UserProfile) => {
      const saved = await api.saveProfile(next);
      setProfile(saved);
      if (environment) {
        await loadPlanFor(environment, saved);
      }
    },
    [environment, loadPlanFor]
  );

  const toggleHabit = useCallback(
    async (actionId: string, actionTitle: string, category: ActionCategory, completed: boolean) => {
      const updated = await api.toggleHabit({
        actionId,
        actionTitle,
        category,
        completed,
      });
      setHabits(updated);
    },
    []
  );

  return (
    <BreatheWiseContext.Provider
      value={{
        environment,
        profile,
        dailyPlan,
        habits,
        loadingEnv,
        loadingPlan,
        error,
        demoMode,
        demoScenario,
        setDemoMode,
        setDemoScenario,
        selectLocation,
        useCurrentLocation,
        refreshAll,
        updateProfile,
        toggleHabit,
      }}
    >
      {children}
    </BreatheWiseContext.Provider>
  );
}

export function useBreatheWise() {
  const ctx = useContext(BreatheWiseContext);
  if (!ctx) throw new Error('useBreatheWise must be used inside BreatheWiseProvider');
  return ctx;
}
