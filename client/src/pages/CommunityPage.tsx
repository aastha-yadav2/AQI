import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Award, CheckCircle2, Trophy, Users } from 'lucide-react';
import { Badge, Button, Card } from '@/components/ui/Primitives';
import { api } from '@/lib/api';
import type { CommunityChallengesData } from '@/types/breathewise';

export function CommunityPage() {
  const [data, setData] = useState<CommunityChallengesData | null>(null);
  const [loadingId, setLoadingId] = useState<string | null>(null);

  useEffect(() => {
    void api.getCommunityChallenges().then(setData);
  }, []);

  async function handleLogAction(challengeId: string) {
    setLoadingId(challengeId);
    try {
      const updated = await api.logChallengeAction(challengeId);
      setData(updated);
    } finally {
      setLoadingId(null);
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="space-y-6"
    >
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
        <div>
          <p className="text-xs uppercase tracking-wider font-semibold text-[#7D8781]">
            Collective Participation
          </p>
          <h1 className="text-2xl sm:text-3xl font-semibold text-[#163C35] mt-1">
            Community Clean-Air Challenges
          </h1>
        </div>
        <Badge variant="air">Measurable Habit Actions</Badge>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
          {(data?.challenges ?? []).map((c) => {
            const pct = Math.min(100, Math.round((c.userActionsLogged / c.targetActions) * 100));
            return (
              <Card key={c.id} className="flex flex-col justify-between gap-4">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <Badge variant="neutral">{c.category}</Badge>
                    <span className="text-xs text-[#7D8781] flex items-center gap-1">
                      <Users className="h-3.5 w-3.5" /> {c.participantsCount}
                    </span>
                  </div>
                  <h2 className="text-lg font-semibold text-[#163C35] mt-3">{c.title}</h2>
                  <p className="text-xs text-[#7D8781] mt-1.5 leading-relaxed">{c.description}</p>
                </div>

                <div className="space-y-3">
                  <div>
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="font-medium text-[#1E2522]">
                        Your progress: {c.userActionsLogged}/{c.targetActions} actions
                      </span>
                      <span className="text-[#7D8781] tabular-nums">{pct}%</span>
                    </div>
                    <div className="h-2 rounded-full bg-[#F2F4EC] overflow-hidden">
                      <div
                        className="h-full bg-[#163C35] rounded-full transition-all"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-1">
                    <span className="text-[11px] text-[#7D8781]">
                      Community total: <strong>{c.communityActionsLogged}</strong> actions
                    </span>
                    <Button
                      size="sm"
                      variant={c.joined ? 'secondary' : 'primary'}
                      disabled={loadingId === c.id}
                      onClick={() => void handleLogAction(c.id)}
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      {loadingId === c.id ? 'Logging...' : 'Log Action'}
                    </Button>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>

        <div className="lg:col-span-4 space-y-4">
          <Card>
            <div className="flex items-center gap-2 mb-4">
              <Trophy className="h-4 w-4 text-[#163C35]" />
              <h2 className="text-lg font-semibold text-[#163C35]">Participation Leaderboard</h2>
            </div>

            <div className="space-y-2.5">
              {(data?.leaderboard ?? []).map((row) => (
                <div
                  key={row.name}
                  className="rounded-xl bg-[#F2F4EC]/75 px-3.5 py-2.5 flex items-center justify-between text-xs"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="h-6 w-6 rounded-full bg-[#163C35] text-[#F2F4EC] flex items-center justify-center font-semibold">
                      {row.rank}
                    </span>
                    <div>
                      <p className="font-semibold text-[#1E2522]">{row.name}</p>
                      <p className="text-[11px] text-[#7D8781]">{row.neighborhood}</p>
                    </div>
                  </div>
                  <div className="text-right tabular-nums">
                    <p className="font-semibold text-[#163C35]">{row.actionsLogged} actions</p>
                    <p className="text-[11px] text-[#7D8781]">{row.streak}d streak</p>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          <Card className="bg-[#C9E7D7]/30">
            <div className="flex items-center gap-2 mb-2">
              <Award className="h-4 w-4 text-[#163C35]" />
              <h3 className="text-sm font-semibold text-[#163C35]">Integrity Note</h3>
            </div>
            <p className="text-xs text-[#1E2522]/85 leading-relaxed">
              {data?.note ??
                'Tracks measurable participation actions only — no unverified CO₂ or pollution reduction claims.'}
            </p>
          </Card>
        </div>
      </div>
    </motion.div>
  );
}
