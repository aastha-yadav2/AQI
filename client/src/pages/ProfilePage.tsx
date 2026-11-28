import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { BarChart3, Check, Flame, Save, User } from 'lucide-react';
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Badge, Button, Card } from '@/components/ui/Primitives';
import { useBreatheWise } from '@/context/BreatheWiseContext';
import { api } from '@/lib/api';
import type { BudgetTier, TransportMode, UserProfile, WeeklyInsightsData } from '@/types/breathewise';

export function ProfilePage() {
  const { profile, updateProfile } = useBreatheWise();
  const [form, setForm] = useState<UserProfile | null>(profile);
  const [presets, setPresets] = useState<Record<string, UserProfile>>({});
  const [insights, setInsights] = useState<WeeklyInsightsData | null>(null);
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    setForm(profile);
  }, [profile]);

  useEffect(() => {
    void api.getProfilePresets().then((r) => setPresets(r.presets));
    void api.getWeeklyInsights().then(setInsights);
  }, []);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!form) return;
    setSaving(true);
    setSavedNotice(false);
    try {
      await updateProfile(form);
      setSavedNotice(true);
      setTimeout(() => setSavedNotice(false), 2500);
    } finally {
      setSaving(false);
    }
  }

  async function applyPreset(key: string) {
    const preset = presets[key];
    if (!preset) return;
    setForm(preset);
    setSaving(true);
    try {
      await updateProfile(preset);
      setSavedNotice(true);
      setTimeout(() => setSavedNotice(false), 2500);
    } finally {
      setSaving(false);
    }
  }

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
            Personalization & Progress
          </p>
          <h1 className="text-2xl sm:text-3xl font-semibold text-[#163C35] mt-1">
            My Profile & Weekly Insights
          </h1>
        </div>

        <div className="flex flex-wrap gap-2">
          {Object.entries(presets).map(([key, p]) => (
            <button
              key={key}
              type="button"
              onClick={() => void applyPreset(key)}
              className="rounded-full border border-[#163C35]/15 bg-white px-3 py-1.5 text-xs font-medium text-[#163C35] hover:bg-[#C9E7D7]/45 cursor-pointer"
            >
              Demo Profile: {p.name.split(' ')[0]}
            </button>
          ))}
        </div>
      </div>

      {/* Weekly Insights */}
      {insights && (
        <Card className="bg-[#C9E7D7]/30 border-[#163C35]/15">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#163C35]">
              <BarChart3 className="h-4 w-4" />
              Weekly Insights
            </span>
            <Badge variant="forest">
              <Flame className="h-3 w-3" /> {insights.streakDays}-day habit streak
            </Badge>
          </div>

          <p className="font-editorial text-xl text-[#1E2522]">{insights.insightHeadline}</p>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 mt-4 items-center">
            <div className="md:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
              <div className="rounded-xl bg-white p-3">
                <span className="text-[#7D8781]">Activities modified</span>
                <p className="text-2xl font-semibold text-[#163C35] tabular-nums mt-1">
                  {insights.activitiesModified}
                </p>
              </div>
              <div className="rounded-xl bg-white p-3">
                <span className="text-[#7D8781]">Actions completed</span>
                <p className="text-2xl font-semibold text-[#163C35] tabular-nums mt-1">
                  {insights.actionsCompleted}
                </p>
              </div>
              <div className="rounded-xl bg-white p-3 col-span-2 sm:col-span-1">
                <span className="text-[#7D8781]">Common condition</span>
                <p className="text-xs font-semibold text-[#1E2522] mt-1.5">
                  {insights.mostCommonCondition}
                </p>
              </div>
            </div>

            <div className="md:col-span-5 h-32 bg-white rounded-xl p-2">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  accessibilityLayer
                  title="Weekly completed actions"
                  desc="Number of completed adaptation actions for each day of the week."
                  data={insights.weeklyProgress}
                >
                  <XAxis dataKey="day" tick={{ fontSize: 10, fill: '#7D8781' }} axisLine={false} tickLine={false} />
                  <YAxis hide />
                  <Tooltip />
                  <Bar dataKey="completed" name="Actions" fill="#163C35" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </Card>
      )}

      {/* Profile Form */}
      {form && (
        <Card>
          <div className="flex items-center gap-2 mb-4">
            <User className="h-4 w-4 text-[#163C35]" />
            <h2 className="text-lg font-semibold text-[#163C35]">Lifestyle & Household Context</h2>
          </div>

          <form onSubmit={handleSave} className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label htmlFor="profile-name" className="block font-medium mb-1">Display Name</label>
              <input
                id="profile-name"
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full h-10 rounded-xl border border-[#163C35]/15 px-3 text-sm bg-[#F2F4EC]/40"
              />
            </div>

            <div>
              <label htmlFor="profile-occupation" className="block font-medium mb-1">Occupation / Lifestyle</label>
              <input
                id="profile-occupation"
                type="text"
                value={form.occupationLifestyle}
                onChange={(e) => setForm({ ...form, occupationLifestyle: e.target.value })}
                className="w-full h-10 rounded-xl border border-[#163C35]/15 px-3 text-sm bg-[#F2F4EC]/40"
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="profile-routine" className="block font-medium mb-1">Typical Daily Routine</label>
              <input
                id="profile-routine"
                type="text"
                value={form.dailyRoutine}
                onChange={(e) => setForm({ ...form, dailyRoutine: e.target.value })}
                className="w-full h-10 rounded-xl border border-[#163C35]/15 px-3 text-sm bg-[#F2F4EC]/40"
              />
            </div>

            <div>
              <label htmlFor="profile-outdoor-activities" className="block font-medium mb-1">Outdoor Activities (comma-separated)</label>
              <input
                id="profile-outdoor-activities"
                type="text"
                value={form.outdoorActivities.join(', ')}
                onChange={(e) =>
                  setForm({
                    ...form,
                    outdoorActivities: e.target.value
                      .split(',')
                      .map((s) => s.trim())
                      .filter(Boolean),
                  })
                }
                className="w-full h-10 rounded-xl border border-[#163C35]/15 px-3 text-sm bg-[#F2F4EC]/40"
              />
            </div>

            <div>
              <label htmlFor="profile-transport" className="block font-medium mb-1">Preferred Transportation</label>
              <select
                id="profile-transport"
                value={form.preferredTransport}
                onChange={(e) =>
                  setForm({ ...form, preferredTransport: e.target.value as TransportMode })
                }
                className="w-full h-10 rounded-xl border border-[#163C35]/15 px-3 text-sm bg-[#F2F4EC]/40"
              >
                <option value="walking">Walking</option>
                <option value="cycling">Cycling</option>
                <option value="public_transport">Public transport</option>
                <option value="shared_transport">Shared transport</option>
                <option value="private_vehicle">Private vehicle</option>
              </select>
            </div>

            <div>
              <label htmlFor="profile-budget" className="block font-medium mb-1">Budget Tier</label>
              <select
                id="profile-budget"
                value={form.budget}
                onChange={(e) => setForm({ ...form, budget: e.target.value as BudgetTier })}
                className="w-full h-10 rounded-xl border border-[#163C35]/15 px-3 text-sm bg-[#F2F4EC]/40"
              >
                <option value="low">Low / No-cost priority</option>
                <option value="moderate">Moderate</option>
                <option value="flexible">Flexible</option>
              </select>
            </div>

            <div>
              <label htmlFor="profile-respiratory-sensitivity" className="block font-medium mb-1">
                Respiratory Sensitivity (Optional — no medical diagnosis made)
              </label>
              <select
                id="profile-respiratory-sensitivity"
                value={form.respiratorySensitivity}
                onChange={(e) =>
                  setForm({
                    ...form,
                    respiratorySensitivity: e.target.value as UserProfile['respiratorySensitivity'],
                  })
                }
                className="w-full h-10 rounded-xl border border-[#163C35]/15 px-3 text-sm bg-[#F2F4EC]/40"
              >
                <option value="prefer_not_to_say">Prefer not to say (skip)</option>
                <option value="none">None reported</option>
                <option value="mild">Mild sensitivity to dust/smoke</option>
                <option value="sensitive">Sensitive group</option>
              </select>
            </div>

            <div className="sm:col-span-2 flex flex-wrap gap-5 pt-1">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.hasChildren}
                  onChange={(e) => setForm({ ...form, hasChildren: e.target.checked })}
                />
                <span>Children in household</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.hasElderly}
                  onChange={(e) => setForm({ ...form, hasElderly: e.target.checked })}
                />
                <span>Older adults in household</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.hasAirPurifier}
                  onChange={(e) => setForm({ ...form, hasAirPurifier: e.target.checked })}
                />
                <span>Air purifier available</span>
              </label>
            </div>

            <div className="sm:col-span-2 flex items-center gap-3 pt-2">
              <Button type="submit" disabled={saving}>
                <Save className="h-4 w-4" />
                {saving ? 'Saving...' : 'Save & Refresh Plan'}
              </Button>
              {savedNotice && (
                <span className="text-xs font-medium text-[#163C35] inline-flex items-center gap-1">
                  <Check className="h-3.5 w-3.5" /> Saved and daily plan updated
                </span>
              )}
            </div>
          </form>
        </Card>
      )}
    </motion.div>
  );
}
