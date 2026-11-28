import { motion } from 'framer-motion';
import { Activity, Car, Home, RefreshCw, ShoppingBag } from 'lucide-react';
import { Badge, Button, Card, SourceTag } from '@/components/ui/Primitives';
import { useBreatheWise } from '@/context/BreatheWiseContext';
import { cn } from '@/lib/utils';
import type { ActionItem } from '@/types/breathewise';

function DomainSection({
  title,
  icon: Icon,
  items,
}: {
  title: string;
  icon: React.ComponentType<{ className?: string }>;
  items: ActionItem[];
}) {
  return (
    <Card>
      <div className="flex items-center gap-2.5 mb-4">
        <div className="h-8 w-8 rounded-xl bg-[#C9E7D7]/60 text-[#163C35] flex items-center justify-center">
          <Icon className="h-4 w-4" />
        </div>
        <h2 className="text-lg font-semibold text-[#163C35]">{title}</h2>
      </div>

      <div className="space-y-3">
        {items.map((item) => (
          <div
            key={item.id}
            className="rounded-xl border border-[#163C35]/10 bg-[#F2F4EC]/55 p-3.5 space-y-2"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span
                  className={cn(
                    'rounded-md px-2 py-0.5 text-[10px] font-bold tracking-wide',
                    item.category === 'CHANGE'
                      ? 'bg-[#F5D8B7] text-[#1E2522]'
                      : item.category === 'AVOID'
                        ? 'bg-[#1E2522] text-[#F2F4EC]'
                        : 'bg-[#C9E7D7] text-[#163C35]'
                  )}
                >
                  {item.category}
                </span>
                <Badge variant="outline">Priority: {item.priority}</Badge>
              </div>
              <SourceTag source={item.sourceType} />
            </div>
            <p className="text-sm font-semibold text-[#1E2522]">{item.action}</p>
            <p className="text-xs text-[#7D8781]">
              <strong className="text-[#1E2522]/80">Why:</strong> {item.reason}
            </p>
          </div>
        ))}
      </div>
    </Card>
  );
}

export function DailyPlanPage() {
  const { dailyPlan, profile, loadingPlan, refreshAll } = useBreatheWise();

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="space-y-6"
    >
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-wider font-semibold text-[#7D8781]">
            Environmental Life Adaptation Engine
          </p>
          <h1 className="text-2xl sm:text-3xl font-semibold text-[#163C35] mt-1">
            My Daily Plan
          </h1>
          <p className="text-sm text-[#7D8781] mt-1">
            Tailored for {profile?.name ?? 'your profile'} ({profile?.occupationLifestyle}) • Budget:{' '}
            <span className="capitalize">{profile?.budget ?? 'low'}</span>
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={() => void refreshAll()} disabled={loadingPlan}>
          <RefreshCw className={cn('h-3.5 w-3.5', loadingPlan && 'animate-spin')} />
          Regenerate Plan
        </Button>
      </div>

      {loadingPlan && !dailyPlan && (
        <div className="space-y-4 animate-pulse">
          <div className="h-28 rounded-2xl bg-white/70" />
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <div className="h-52 rounded-2xl bg-white/70" />
            <div className="h-52 rounded-2xl bg-white/70" />
          </div>
        </div>
      )}

      {dailyPlan && (
        <>
          <Card className="bg-[#C9E7D7]/30 border-[#163C35]/15">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
              <Badge variant="forest">
                {dailyPlan.generatedBy === 'gemini_plus_rules'
                  ? 'Gemini AI + Deterministic Safety Rules'
                  : 'Deterministic Safety Rules Engine'}
              </Badge>
              <span className="text-xs text-[#7D8781]">{dailyPlan.conditions}</span>
            </div>
            <p className="font-editorial text-lg sm:text-xl text-[#1E2522]">{dailyPlan.summary}</p>
          </Card>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <DomainSection
              title="Activity Planner"
              icon={Activity}
              items={dailyPlan.categories.activityPlanner}
            />
            <DomainSection
              title="Commute Planner"
              icon={Car}
              items={dailyPlan.categories.commutePlanner}
            />
            <DomainSection
              title="Errand Planner"
              icon={ShoppingBag}
              items={dailyPlan.categories.errandPlanner}
            />
            <DomainSection
              title="Home Environment"
              icon={Home}
              items={dailyPlan.categories.homeEnvironment}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <Card>
              <h3 className="font-semibold text-[#163C35] mb-3">Alternative Activities</h3>
              <ul className="space-y-2 text-sm text-[#1E2522]">
                {dailyPlan.alternativeActivities.map((alt, i) => (
                  <li key={i} className="rounded-xl bg-[#F2F4EC] px-3.5 py-2.5">
                    {alt}
                  </li>
                ))}
              </ul>
            </Card>
            <Card>
              <h3 className="font-semibold text-[#163C35] mb-3">Practical Indoor Precautions</h3>
              <ul className="space-y-2 text-sm text-[#1E2522]">
                {dailyPlan.indoorRecommendations.map((rec, i) => (
                  <li key={i} className="rounded-xl bg-[#F2F4EC] px-3.5 py-2.5">
                    {rec}
                  </li>
                ))}
              </ul>
            </Card>
          </div>
        </>
      )}
    </motion.div>
  );
}
