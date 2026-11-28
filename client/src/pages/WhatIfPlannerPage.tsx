import { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, CheckCircle, Compass, Sparkles } from 'lucide-react';
import { Badge, Button, Card, SourceTag } from '@/components/ui/Primitives';
import { useBreatheWise } from '@/context/BreatheWiseContext';
import { api } from '@/lib/api';
import { cn } from '@/lib/utils';
import type { TransportMode, WhatIfResponse } from '@/types/breathewise';

const PRESETS = [
  {
    label: 'Basketball for 2 hours',
    activity: 'Play basketball outdoors',
    plannedTime: '18:00',
    durationMinutes: 120,
    location: 'Neighborhood outdoor court',
    transportMode: 'walking' as TransportMode,
  },
  {
    label: 'Commute to college',
    activity: 'Commute to college',
    plannedTime: '08:30',
    durationMinutes: 45,
    location: 'Main arterial road corridor',
    transportMode: 'public_transport' as TransportMode,
  },
  {
    label: 'Run at 6 PM',
    activity: 'Go for a 5km run',
    plannedTime: '18:00',
    durationMinutes: 40,
    location: 'City park perimeter',
    transportMode: 'walking' as TransportMode,
  },
  {
    label: 'Visit the market',
    activity: 'Visit open-air vegetable market',
    plannedTime: '11:30',
    durationMinutes: 50,
    location: 'Local street market',
    transportMode: 'walking' as TransportMode,
  },
  {
    label: 'Children play outside',
    activity: 'Children outdoor playground time',
    plannedTime: '17:00',
    durationMinutes: 60,
    location: 'Community park',
    transportMode: 'walking' as TransportMode,
  },
];

export function WhatIfPlannerPage() {
  const { environment, profile } = useBreatheWise();
  const [activity, setActivity] = useState(PRESETS[0].activity);
  const [plannedTime, setPlannedTime] = useState(PRESETS[0].plannedTime);
  const [durationMinutes, setDurationMinutes] = useState(PRESETS[0].durationMinutes);
  const [location, setLocation] = useState(PRESETS[0].location);
  const [transportMode, setTransportMode] = useState<TransportMode>(PRESETS[0].transportMode);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<WhatIfResponse | null>(null);
  const [err, setErr] = useState<string | null>(null);

  async function runEvaluation(overrides?: Partial<(typeof PRESETS)[0]>) {
    setLoading(true);
    setErr(null);
    try {
      const res = await api.evaluateWhatIf({
        activity: overrides?.activity ?? activity,
        plannedTime: overrides?.plannedTime ?? plannedTime,
        durationMinutes: overrides?.durationMinutes ?? Number(durationMinutes),
        location: overrides?.location ?? location,
        transportMode: overrides?.transportMode ?? transportMode,
        environment: environment ?? undefined,
        profile: profile ?? undefined,
      });
      setResult(res);
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Evaluation failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="space-y-6"
    >
      <div>
        <p className="text-xs uppercase tracking-wider font-semibold text-[#7D8781]">
          Signature Interactive Feature
        </p>
        <h1 className="text-2xl sm:text-3xl font-semibold text-[#163C35] mt-1">
          What-If Planner
        </h1>
        <p className="text-sm text-[#7D8781] mt-1">
          Test any planned activity against live or demo environmental conditions before you head out.
        </p>
      </div>

      {/* Quick Presets */}
      <div className="flex flex-wrap gap-2">
        {PRESETS.map((p) => (
          <button
            key={p.label}
            type="button"
            onClick={() => {
              setActivity(p.activity);
              setPlannedTime(p.plannedTime);
              setDurationMinutes(p.durationMinutes);
              setLocation(p.location);
              setTransportMode(p.transportMode);
              void runEvaluation(p);
            }}
            className="rounded-full border border-[#163C35]/15 bg-white px-3.5 py-1.5 text-xs font-medium text-[#163C35] hover:bg-[#C9E7D7]/45 transition-colors cursor-pointer"
          >
            {p.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Form */}
        <Card className="lg:col-span-5">
          <h2 className="text-lg font-semibold text-[#163C35] mb-4 flex items-center gap-2">
            <Compass className="h-4 w-4" />
            Describe Your Plan
          </h2>

          <form
            aria-busy={loading}
            onSubmit={(e) => {
              e.preventDefault();
              void runEvaluation();
            }}
            className="space-y-4"
          >
            <div>
              <label htmlFor="what-if-activity" className="block text-xs font-medium text-[#1E2522] mb-1">Activity</label>
              <input
                id="what-if-activity"
                type="text"
                required
                value={activity}
                onChange={(e) => setActivity(e.target.value)}
                className="w-full h-10 rounded-xl border border-[#163C35]/15 px-3 text-sm bg-[#F2F4EC]/40"
                placeholder="e.g. Play basketball for two hours"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="what-if-time" className="block text-xs font-medium text-[#1E2522] mb-1">Planned Time</label>
                <input
                  id="what-if-time"
                  type="time"
                  required
                  value={plannedTime}
                  onChange={(e) => setPlannedTime(e.target.value)}
                  className="w-full h-10 rounded-xl border border-[#163C35]/15 px-3 text-sm bg-[#F2F4EC]/40"
                  placeholder="18:00"
                />
              </div>
              <div>
                <label htmlFor="what-if-duration" className="block text-xs font-medium text-[#1E2522] mb-1">Duration (min)</label>
                <input
                  id="what-if-duration"
                  type="number"
                  min={5}
                  max={720}
                  required
                  value={durationMinutes}
                  onChange={(e) => setDurationMinutes(Number(e.target.value))}
                  className="w-full h-10 rounded-xl border border-[#163C35]/15 px-3 text-sm bg-[#F2F4EC]/40"
                />
              </div>
            </div>

            <div>
              <label htmlFor="what-if-location" className="block text-xs font-medium text-[#1E2522] mb-1">Location</label>
              <input
                id="what-if-location"
                type="text"
                required
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full h-10 rounded-xl border border-[#163C35]/15 px-3 text-sm bg-[#F2F4EC]/40"
              />
            </div>

            <div>
              <label htmlFor="what-if-transport" className="block text-xs font-medium text-[#1E2522] mb-1">Transportation</label>
              <select
                id="what-if-transport"
                value={transportMode}
                onChange={(e) => setTransportMode(e.target.value as TransportMode)}
                className="w-full h-10 rounded-xl border border-[#163C35]/15 px-3 text-sm bg-[#F2F4EC]/40"
              >
                <option value="walking">Walking</option>
                <option value="cycling">Cycling</option>
                <option value="public_transport">Public transport</option>
                <option value="shared_transport">Shared transport</option>
                <option value="private_vehicle">Private vehicle</option>
              </select>
            </div>

            <p className="sr-only" role="status">
              {loading ? 'Evaluating your plan.' : result ? 'Plan evaluation complete.' : ''}
            </p>
            {err && <p className="text-xs text-red-700" role="alert">{err}</p>}

            <Button type="submit" className="w-full" disabled={loading}>
              <Sparkles className="h-4 w-4" />
              {loading ? 'Evaluating Conditions...' : 'Analyze My Plan'}
            </Button>
          </form>
        </Card>

        {/* Output */}
        <div className="lg:col-span-7">
          {!result ? (
            <Card className="h-full flex flex-col items-center justify-center text-center py-12 bg-white/70">
              <Compass className="h-10 w-10 text-[#163C35]/40 mb-3" />
              <h3 className="font-editorial text-xl text-[#163C35]">Ready to evaluate your plan</h3>
              <p className="text-xs text-[#7D8781] max-w-sm mt-1">
                Pick a preset above or enter your own activity to see whether to proceed, modify, reschedule, or move indoors.
              </p>
            </Card>
          ) : (
            <Card className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Badge
                  variant={
                    result.riskLevel === 'high' || result.riskLevel === 'elevated' ? 'amber' : 'air'
                  }
                >
                  {result.recommendedDecision}
                </Badge>
                <SourceTag source={result.sourceType} />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="rounded-xl bg-[#F2F4EC] p-3">
                  <span className="font-semibold uppercase text-[#7D8781] block mb-1">Your plan</span>
                  <p className="text-[#1E2522] font-medium">{result.yourPlan}</p>
                </div>
                <div className="rounded-xl bg-[#F2F4EC] p-3">
                  <span className="font-semibold uppercase text-[#7D8781] block mb-1">
                    Environmental context
                  </span>
                  <p className="text-[#1E2522] font-medium">{result.environmentalContext}</p>
                </div>
              </div>

              <div
                className={cn(
                  'rounded-xl p-4 border',
                  result.riskLevel === 'high' || result.riskLevel === 'elevated'
                    ? 'bg-[#F5D8B7]/35 border-[#1E2522]/15'
                    : 'bg-[#C9E7D7]/35 border-[#163C35]/15'
                )}
              >
                <span className="text-xs font-semibold uppercase tracking-wider text-[#163C35] block">
                  Recommended decision
                </span>
                <p className="font-editorial text-2xl text-[#163C35] mt-1">
                  {result.recommendedDecision}
                </p>
                <p className="text-sm text-[#1E2522] mt-2 leading-relaxed">
                  <strong className="font-semibold">Why we recommend it:</strong> {result.whyWeRecommendIt}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-[#7D8781] mb-2">
                    Alternative options
                  </h3>
                  <ul className="space-y-2 text-xs text-[#1E2522]">
                    {result.alternativeOptions.map((opt, idx) => (
                      <li key={idx} className="flex items-start gap-2 rounded-lg bg-[#F2F4EC] p-2.5">
                        <ArrowRight className="h-3.5 w-3.5 text-[#163C35] shrink-0 mt-0.5" />
                        <span>{opt}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-[#7D8781] mb-2">
                    What you can do instead
                  </h3>
                  <ul className="space-y-2 text-xs text-[#1E2522]">
                    {result.whatYouCanDoInstead.map((alt, idx) => (
                      <li key={idx} className="flex items-start gap-2 rounded-lg bg-[#C9E7D7]/30 p-2.5">
                        <CheckCircle className="h-3.5 w-3.5 text-[#163C35] shrink-0 mt-0.5" />
                        <span>{alt}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </Card>
          )}
        </div>
      </div>
    </motion.div>
  );
}
