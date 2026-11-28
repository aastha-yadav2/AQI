import { motion } from 'framer-motion';
import {
  ArrowRight,
  CheckCircle2,
  Circle,
  CloudSun,
  Compass,
  Droplets,
  Flame,
  MapPin,
  ShieldAlert,
  Sparkles,
  Wind,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import {
  Area,
  AreaChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Badge, Button, Card, SourceTag } from '@/components/ui/Primitives';
import { useBreatheWise } from '@/context/BreatheWiseContext';
import { cn, formatRelativeTime, getAqiTone } from '@/lib/utils';

export function DashboardPage() {
  const { environment, dailyPlan, habits, loadingEnv, loadingPlan, toggleHabit } = useBreatheWise();

  if (loadingEnv && !environment) {
    return (
      <div className="space-y-4 animate-pulse">
        <div className="h-44 rounded-2xl bg-white/70" />
        <div className="h-64 rounded-2xl bg-white/70" />
      </div>
    );
  }

  const tone = getAqiTone(environment?.aqi ?? null);
  const completedSet = new Set(
    (habits?.habits ?? []).filter((h) => h.completed).map((h) => h.actionId)
  );

  const changeAction = dailyPlan?.actions.find((a) => a.category === 'CHANGE') ?? dailyPlan?.actions[0];
  const avoidAction = dailyPlan?.actions.find((a) => a.category === 'AVOID') ?? dailyPlan?.actions[1];
  const keepAction = dailyPlan?.actions.find((a) => a.category === 'KEEP') ?? dailyPlan?.actions[2];

  const keyDecisionCards = [
    { label: 'CHANGE', item: changeAction, pill: 'bg-[#F5D8B7] text-[#1E2522]' },
    { label: 'AVOID', item: avoidAction, pill: 'bg-[#1E2522] text-[#F2F4EC]' },
    { label: 'KEEP', item: keepAction, pill: 'bg-[#C9E7D7] text-[#163C35]' },
  ].filter((c) => Boolean(c.item));

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="space-y-6"
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-wider font-semibold text-[#7D8781]">
            Daily Environmental Decision Brief
          </p>
          <h1 className="text-2xl sm:text-3xl font-semibold text-[#163C35] mt-1">
            Today’s Adaptation Overview
          </h1>
        </div>
        <div className="flex items-center gap-2">
          <Link to="/what-if">
            <Button variant="primary" size="sm">
              <Compass className="h-3.5 w-3.5" />
              Test a Plan (What-If)
            </Button>
          </Link>
          <Link to="/assistant">
            <Button variant="outline" size="sm">
              Ask BreatheWise
            </Button>
          </Link>
        </div>
      </div>

      {/* A. Location & Environment + B. Today's Air Intelligence */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <Card className="lg:col-span-5 flex flex-col justify-between">
          <div>
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-1.5 text-sm font-medium text-[#163C35]">
                  <MapPin className="h-4 w-4 shrink-0" />
                  <span>{environment?.location.name ?? 'Location unavailable'}</span>
                </div>
                <p className="text-xs text-[#7D8781] mt-0.5">
                  Updated {environment ? formatRelativeTime(environment.lastUpdated) : '--'} •{' '}
                  {environment?.dataSource}
                </p>
              </div>
              <Badge variant={environment?.status === 'live' ? 'air' : 'amber'}>
                <span className={cn('h-1.5 w-1.5 rounded-full', tone.dot)} />
                {environment?.status === 'live'
                  ? 'Live Data'
                  : environment?.status === 'demo'
                    ? 'Demo Data'
                    : environment?.status ?? 'Unavailable'}
              </Badge>
            </div>

            <div className="mt-5 flex items-baseline gap-4">
              <div className="text-5xl font-semibold tabular-nums tracking-tight text-[#163C35]">
                {environment?.aqi !== null && environment?.aqi !== undefined
                  ? environment.aqi
                  : 'N/A'}
              </div>
              <div>
                <span className={cn('inline-block rounded-full border px-3 py-0.5 text-xs font-semibold', tone.badgeBg)}>
                  {environment?.aqiCategory ?? 'Unavailable'}
                </span>
                <p className="text-xs text-[#7D8781] mt-1">
                  US AQI {environment?.dominantPollutant ? `• Dominant: ${environment.dominantPollutant}` : ''}
                </p>
              </div>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-[#163C35]/10 grid grid-cols-3 gap-3 text-xs">
            <div className="rounded-xl bg-[#F2F4EC] p-2.5">
              <span className="text-[#7D8781] flex items-center gap-1">
                <CloudSun className="h-3.5 w-3.5" /> Temp
              </span>
              <p className="font-semibold text-[#1E2522] mt-1 tabular-nums">
                {environment?.weather.temperatureC !== null && environment?.weather.temperatureC !== undefined
                  ? `${environment.weather.temperatureC}°C`
                  : 'N/A'}
              </p>
            </div>
            <div className="rounded-xl bg-[#F2F4EC] p-2.5">
              <span className="text-[#7D8781] flex items-center gap-1">
                <Wind className="h-3.5 w-3.5" /> Wind
              </span>
              <p className="font-semibold text-[#1E2522] mt-1 tabular-nums">
                {environment?.weather.windSpeedKmh !== null && environment?.weather.windSpeedKmh !== undefined
                  ? `${environment.weather.windSpeedKmh} km/h`
                  : 'N/A'}
              </p>
            </div>
            <div className="rounded-xl bg-[#F2F4EC] p-2.5">
              <span className="text-[#7D8781] flex items-center gap-1">
                <Droplets className="h-3.5 w-3.5" /> Humidity
              </span>
              <p className="font-semibold text-[#1E2522] mt-1 tabular-nums">
                {environment?.weather.humidityPercent !== null && environment?.weather.humidityPercent !== undefined
                  ? `${environment.weather.humidityPercent}%`
                  : 'N/A'}
              </p>
            </div>
          </div>
        </Card>

        <Card className={cn('lg:col-span-7 flex flex-col justify-between', tone.isWarning ? 'bg-[#F5D8B7]/25' : 'bg-white')}>
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#163C35]">
                <Sparkles className="h-3.5 w-3.5" />
                Today’s Air Intelligence
              </span>
              <span className="text-[11px] text-[#7D8781]">
                {dailyPlan?.generatedBy === 'gemini_plus_rules'
                  ? 'Gemini + Safety Rules'
                  : 'Deterministic Rules Engine'}
              </span>
            </div>

            <p className="font-editorial text-xl sm:text-2xl text-[#1E2522] leading-snug mt-3">
              {loadingPlan
                ? 'Analyzing current conditions and your daily routine...'
                : dailyPlan?.summary}
            </p>

            <p className="text-xs text-[#7D8781] mt-3">
              {dailyPlan?.conditions}
            </p>
          </div>

          <div className="mt-5 pt-4 border-t border-[#163C35]/10 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2 text-xs">
              <span className="rounded-lg bg-white/80 border border-[#163C35]/10 px-2.5 py-1 tabular-nums">
                PM2.5: <strong>{environment?.pollutants.pm25 ?? 'N/A'}</strong> µg/m³
              </span>
              <span className="rounded-lg bg-white/80 border border-[#163C35]/10 px-2.5 py-1 tabular-nums">
                PM10: <strong>{environment?.pollutants.pm10 ?? 'N/A'}</strong> µg/m³
              </span>
              <span className="rounded-lg bg-white/80 border border-[#163C35]/10 px-2.5 py-1 tabular-nums">
                NO₂: <strong>{environment?.pollutants.no2 ?? 'N/A'}</strong> µg/m³
              </span>
            </div>
            <Link to="/air-quality" className="text-xs font-semibold text-[#163C35] hover:underline inline-flex items-center gap-1">
              Full pollutant breakdown <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
        </Card>
      </div>

      {/* C. What should I change today? */}
      <Card className="border-[#163C35]/15">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-5">
          <div>
            <h2 className="text-xl sm:text-2xl font-semibold text-[#163C35]">
              What should I change today?
            </h2>
            <p className="text-xs text-[#7D8781] mt-0.5">
              Practical decisions tailored to your routine, household, and current conditions.
            </p>
          </div>
          <Link to="/plan" className="text-xs font-semibold text-[#163C35] hover:underline inline-flex items-center gap-1">
            Open full Daily Plan <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {keyDecisionCards.map(({ label, item, pill }) =>
            item ? (
              <div
                key={item.id}
                className="rounded-xl border border-[#163C35]/10 bg-[#F2F4EC]/65 p-4 flex flex-col justify-between gap-3"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className={cn('rounded-md px-2 py-0.5 text-[11px] font-bold tracking-wide', pill)}>
                      {label}
                    </span>
                    <SourceTag source={item.sourceType} />
                  </div>
                  <p className="font-semibold text-sm text-[#1E2522] mt-3 leading-snug">
                    {item.action}
                  </p>
                </div>
                <p className="text-xs text-[#7D8781] leading-relaxed border-t border-[#163C35]/8 pt-2.5">
                  <strong className="text-[#1E2522]/80">Why:</strong> {item.reason}
                </p>
              </div>
            ) : null
          )}
        </div>
      </Card>

      {/* D. Daily Action Score + 24h Trend */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <Card className="lg:col-span-7">
          <div className="flex items-center justify-between gap-3 mb-4">
            <div>
              <h2 className="text-lg font-semibold text-[#163C35]">Daily Action Score</h2>
              <p className="text-xs text-[#7D8781]">
                Mark practical exposure-reducing habits you completed today.
              </p>
            </div>
            <div className="flex items-center gap-3">
              <div className="text-right">
                <div className="text-2xl font-semibold text-[#163C35] tabular-nums">
                  {habits?.dailyAdaptationScore ?? 0}
                  <span className="text-xs font-normal text-[#7D8781]">/100</span>
                </div>
                <div className="text-[11px] text-[#7D8781] flex items-center justify-end gap-1">
                  <Flame className="h-3 w-3 text-[#163C35]" />
                  {habits?.streakDays ?? 0}-day streak
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-2.5">
            {(dailyPlan?.actions ?? []).slice(0, 5).map((action) => {
              const isDone = completedSet.has(action.id);
              return (
                <button
                  key={action.id}
                  type="button"
                  onClick={() => void toggleHabit(action.id, action.action, action.category, !isDone)}
                  className={cn(
                    'w-full text-left rounded-xl border px-3.5 py-2.5 flex items-start gap-3 transition-colors cursor-pointer',
                    isDone
                      ? 'bg-[#C9E7D7]/35 border-[#163C35]/20'
                      : 'bg-white border-[#163C35]/10 hover:bg-[#F2F4EC]/70'
                  )}
                >
                  {isDone ? (
                    <CheckCircle2 className="h-4 w-4 text-[#163C35] shrink-0 mt-0.5" />
                  ) : (
                    <Circle className="h-4 w-4 text-[#7D8781] shrink-0 mt-0.5" />
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-bold uppercase text-[#7D8781]">
                        {action.category}
                      </span>
                      <span
                        className={cn(
                          'text-sm font-medium',
                          isDone ? 'line-through text-[#7D8781]' : 'text-[#1E2522]'
                        )}
                      >
                        {action.action}
                      </span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
          <p className="text-[11px] text-[#7D8781] mt-3">
            Tracks your personal adaptation actions completed ({habits?.actionsCompletedToday ?? 0} today).
          </p>
        </Card>

        <Card className="lg:col-span-5 flex flex-col justify-between">
          <div>
            <h2 className="text-lg font-semibold text-[#163C35]">24h Air & Dispersion Trend</h2>
            <p className="text-xs text-[#7D8781] mb-4">
              Forecast AQI curve to help time errands and ventilation.
            </p>
            <div className="h-48 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  accessibilityLayer
                  title="24-hour air quality and dispersion trend"
                  desc="Forecast US Air Quality Index for each hour to support timing outdoor activities."
                  data={environment?.hourly ?? []}
                >
                  <defs>
                    <linearGradient id="aqiGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#163C35" stopOpacity={0.25} />
                      <stop offset="95%" stopColor="#163C35" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#7D8781' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: '#7D8781' }} axisLine={false} tickLine={false} width={32} />
                  <Tooltip
                    contentStyle={{
                      borderRadius: '12px',
                      border: '1px solid rgba(22,60,53,0.15)',
                      fontSize: '12px',
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="aqi"
                    name="US AQI"
                    stroke="#163C35"
                    strokeWidth={2}
                    fill="url(#aqiGrad)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {environment?.limitations && environment.limitations.length > 0 && (
            <div className="mt-3 pt-3 border-t border-[#163C35]/10 flex items-start gap-2 text-[11px] text-[#7D8781]">
              <ShieldAlert className="h-3.5 w-3.5 shrink-0 mt-0.5 text-[#163C35]" />
              <span>{environment.limitations[0]}</span>
            </div>
          )}
        </Card>
      </div>
    </motion.div>
  );
}
