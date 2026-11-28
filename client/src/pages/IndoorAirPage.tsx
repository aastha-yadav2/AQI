import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, Home, ShieldCheck, Wind } from 'lucide-react';
import { Badge, Button, Card, SourceTag } from '@/components/ui/Primitives';
import { useBreatheWise } from '@/context/BreatheWiseContext';
import { api } from '@/lib/api';
import { cn } from '@/lib/utils';
import type { BudgetTier, IndoorRecommendationsResponse } from '@/types/breathewise';

export function IndoorAirPage() {
  const { environment, profile } = useBreatheWise();
  const [homeType, setHomeType] = useState<'apartment' | 'independent_house' | 'shared_room' | 'hostel_dorm'>('apartment');
  const [roomSizeSqFt, setRoomSizeSqFt] = useState(180);
  const [ventilationAvailability, setVentilationAvailability] = useState<'cross_ventilation' | 'single_window' | 'limited_mechanical'>('single_window');
  const [hasAirPurifier, setHasAirPurifier] = useState(profile?.hasAirPurifier ?? false);
  const [cookingFuel, setCookingFuel] = useState<'electric_induction' | 'lpg_gas' | 'solid_biomass' | 'mixed'>(profile?.cookingFuel ?? 'lpg_gas');
  const [indoorSmokingExposure, setIndoorSmokingExposure] = useState(false);
  const [budget, setBudget] = useState<BudgetTier>(profile?.budget ?? 'low');
  const [householdMembers, setHouseholdMembers] = useState(profile?.householdSize ?? 3);
  const [data, setData] = useState<IndoorRecommendationsResponse | null>(null);
  const [loading, setLoading] = useState(false);

  async function fetchRecommendations() {
    setLoading(true);
    try {
      const res = await api.getIndoorRecommendations({
        homeType,
        roomSizeSqFt: Number(roomSizeSqFt),
        ventilationAvailability,
        hasAirPurifier,
        cookingFuel,
        indoorSmokingExposure,
        budget,
        householdMembers: Number(householdMembers),
        hasSensitiveMembers: Boolean(profile?.hasChildren || profile?.hasElderly),
        outdoorAqi: environment?.aqi ?? null,
      });
      setData(res);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void fetchRecommendations();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [environment?.aqi]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="space-y-6"
    >
      <div>
        <p className="text-xs uppercase tracking-wider font-semibold text-[#7D8781]">
          Budget-Aware & Practical
        </p>
        <h1 className="text-2xl sm:text-3xl font-semibold text-[#163C35] mt-1">
          Indoor Air Intelligence
        </h1>
        <p className="text-sm text-[#7D8781] mt-1">
          Actionable indoor air improvements across three tiers — starting with zero-cost habits and outdoor-aware ventilation.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Household inputs */}
        <Card className="lg:col-span-4 space-y-4 h-fit">
          <h2 className="text-lg font-semibold text-[#163C35] flex items-center gap-2">
            <Home className="h-4 w-4" />
            Your Space (Optional)
          </h2>

          <div className="space-y-3 text-xs">
            <div>
              <label htmlFor="indoor-home-type" className="block font-medium mb-1">Home type</label>
              <select
                id="indoor-home-type"
                value={homeType}
                onChange={(e) => setHomeType(e.target.value as typeof homeType)}
                className="w-full h-9 rounded-xl border border-[#163C35]/15 px-3 bg-[#F2F4EC]/40"
              >
                <option value="apartment">Apartment</option>
                <option value="independent_house">Independent house</option>
                <option value="shared_room">Shared room</option>
                <option value="hostel_dorm">Hostel / Dorm</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label htmlFor="indoor-room-size" className="block font-medium mb-1">Room size (sq ft)</label>
                <input
                  id="indoor-room-size"
                  type="number"
                  min={50}
                  max={5000}
                  value={roomSizeSqFt}
                  onChange={(e) => setRoomSizeSqFt(Number(e.target.value))}
                  className="w-full h-9 rounded-xl border border-[#163C35]/15 px-3 bg-[#F2F4EC]/40"
                />
              </div>
              <div>
                <label htmlFor="indoor-household-size" className="block font-medium mb-1">Household size</label>
                <input
                  id="indoor-household-size"
                  type="number"
                  min={1}
                  max={20}
                  value={householdMembers}
                  onChange={(e) => setHouseholdMembers(Number(e.target.value))}
                  className="w-full h-9 rounded-xl border border-[#163C35]/15 px-3 bg-[#F2F4EC]/40"
                />
              </div>
            </div>

            <div>
              <label htmlFor="indoor-ventilation" className="block font-medium mb-1">Ventilation</label>
              <select
                id="indoor-ventilation"
                value={ventilationAvailability}
                onChange={(e) => setVentilationAvailability(e.target.value as typeof ventilationAvailability)}
                className="w-full h-9 rounded-xl border border-[#163C35]/15 px-3 bg-[#F2F4EC]/40"
              >
                <option value="cross_ventilation">Cross-ventilation (2+ sides)</option>
                <option value="single_window">Single window</option>
                <option value="limited_mechanical">Limited / mechanical only</option>
              </select>
            </div>

            <div>
              <label htmlFor="indoor-cooking-fuel" className="block font-medium mb-1">Cooking fuel</label>
              <select
                id="indoor-cooking-fuel"
                value={cookingFuel}
                onChange={(e) => setCookingFuel(e.target.value as typeof cookingFuel)}
                className="w-full h-9 rounded-xl border border-[#163C35]/15 px-3 bg-[#F2F4EC]/40"
              >
                <option value="electric_induction">Electric / Induction</option>
                <option value="lpg_gas">LPG / Piped Gas</option>
                <option value="solid_biomass">Solid fuel / Biomass</option>
                <option value="mixed">Mixed</option>
              </select>
            </div>

            <div>
              <label htmlFor="indoor-budget" className="block font-medium mb-1">Budget</label>
              <select
                id="indoor-budget"
                value={budget}
                onChange={(e) => setBudget(e.target.value as BudgetTier)}
                className="w-full h-9 rounded-xl border border-[#163C35]/15 px-3 bg-[#F2F4EC]/40"
              >
                <option value="low">Low / Zero-cost focus</option>
                <option value="moderate">Moderate</option>
                <option value="flexible">Flexible</option>
              </select>
            </div>

            <label className="flex items-center gap-2 pt-1 cursor-pointer">
              <input
                type="checkbox"
                checked={hasAirPurifier}
                onChange={(e) => setHasAirPurifier(e.target.checked)}
              />
              <span>Already have an air purifier</span>
            </label>

            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={indoorSmokingExposure}
                onChange={(e) => setIndoorSmokingExposure(e.target.checked)}
              />
              <span>Indoor smoking exposure present</span>
            </label>

            <Button onClick={() => void fetchRecommendations()} className="w-full" disabled={loading}>
              {loading ? 'Updating...' : 'Update Indoor Guidance'}
            </Button>
          </div>
        </Card>

        {/* Recommendations */}
        <div className="lg:col-span-8 space-y-5">
          {data && (
            <>
              <Card
                className={cn(
                  'border',
                  data.ventilationGuidance.shouldOpenWindows
                    ? 'bg-[#C9E7D7]/35 border-[#163C35]/20'
                    : 'bg-[#F5D8B7]/35 border-[#1E2522]/15'
                )}
              >
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#163C35]">
                    <Wind className="h-4 w-4" />
                    Outdoor-Aware Window Ventilation
                  </span>
                  <Badge variant={data.ventilationGuidance.shouldOpenWindows ? 'air' : 'amber'}>
                    {data.ventilationGuidance.shouldOpenWindows ? 'Safe to Open Windows' : 'Keep Windows Mostly Closed'}
                  </Badge>
                </div>
                <p className="text-sm font-medium text-[#1E2522]">{data.ventilationGuidance.windowAdvice}</p>
                <p className="text-xs text-[#7D8781] mt-2">
                  <strong>Best timing:</strong> {data.ventilationGuidance.bestWindowTiming}
                </p>
              </Card>

              {[
                { title: 'Level 1 — No-cost changes', subtitle: 'Immediate habits anyone can do today', items: data.level1NoCost },
                { title: 'Level 2 — Low-cost improvements', subtitle: 'Simple household adjustments', items: data.level2LowCost },
                { title: 'Level 3 — Equipment-based improvements', subtitle: 'Sized to your room & budget', items: data.level3Equipment },
              ].map((tier) => (
                <Card key={tier.title}>
                  <div className="mb-3">
                    <h3 className="text-lg font-semibold text-[#163C35]">{tier.title}</h3>
                    <p className="text-xs text-[#7D8781]">{tier.subtitle}</p>
                  </div>
                  <div className="space-y-3">
                    {tier.items.map((tip) => (
                      <div key={tip.id} className="rounded-xl bg-[#F2F4EC]/65 p-3.5 space-y-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold text-sm text-[#1E2522] flex items-center gap-2">
                            <CheckCircle2 className="h-4 w-4 text-[#163C35] shrink-0" />
                            {tip.title}
                          </span>
                          <SourceTag source={tip.sourceType} />
                        </div>
                        <p className="text-xs text-[#1E2522]/90 pl-6">{tip.detail}</p>
                        <p className="text-[11px] text-[#7D8781] pl-6">
                          <strong>Why:</strong> {tip.reason}
                        </p>
                      </div>
                    ))}
                  </div>
                </Card>
              ))}

              <div className="flex items-start gap-2 text-xs text-[#7D8781] px-1">
                <ShieldCheck className="h-4 w-4 text-[#163C35] shrink-0 mt-0.5" />
                <span>{data.limitations.join(' ')}</span>
              </div>
            </>
          )}
        </div>
      </div>
    </motion.div>
  );
}
