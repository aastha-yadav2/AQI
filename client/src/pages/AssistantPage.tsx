import { useState } from 'react';
import { motion } from 'framer-motion';
import { Info, Send, Sparkles } from 'lucide-react';
import { Badge, Button, Card } from '@/components/ui/Primitives';
import { useBreatheWise } from '@/context/BreatheWiseContext';
import { api } from '@/lib/api';
import type { AiChatResponse } from '@/types/breathewise';

const QUICK_QUESTIONS = [
  'Can I play basketball today?',
  'How can I protect myself on a low budget?',
  'Should I open my windows?',
  'What can I do to improve the air in my room?',
  'Is walking to college a good idea today?',
];

interface ChatTurn {
  role: 'user' | 'assistant';
  content: string;
  meta?: AiChatResponse;
}

export function AssistantPage() {
  const { environment, profile, dailyPlan } = useBreatheWise();
  const [turns, setTurns] = useState<ChatTurn[]>([
    {
      role: 'assistant',
      content:
        'Hi — I’m Ask BreatheWise. I use your current air quality, weather, and household profile to help you adapt your day practically. Ask me about workouts, commuting, windows, or low-budget indoor air steps.',
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  async function sendMessage(text: string) {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    const nextTurns: ChatTurn[] = [...turns, { role: 'user', content: trimmed }];
    setTurns(nextTurns);
    setInput('');
    setLoading(true);

    try {
      const res = await api.sendAiChat({
        message: trimmed,
        history: nextTurns.map((t) => ({ role: t.role, content: t.content })),
        environment: environment ?? undefined,
        profile: profile ?? undefined,
        dailyPlanSummary: dailyPlan?.summary,
      });
      setTurns((prev) => [
        ...prev,
        { role: 'assistant', content: res.reply, meta: res },
      ]);
    } catch (e) {
      setTurns((prev) => [
        ...prev,
        {
          role: 'assistant',
          content:
            e instanceof Error
              ? `I couldn't reach the assistant service (${e.message}). Please try again.`
              : 'Unable to respond right now.',
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="space-y-5"
    >
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
        <div>
          <p className="text-xs uppercase tracking-wider font-semibold text-[#7D8781]">
            Contextual Decision Assistant
          </p>
          <h1 className="text-2xl sm:text-3xl font-semibold text-[#163C35] mt-1">
            Ask BreatheWise
          </h1>
        </div>
        <Badge variant="neutral">
          Context: {environment?.location.name ?? 'Loading'} • AQI {environment?.aqi ?? 'N/A'}
        </Badge>
      </div>

      <div className="flex flex-wrap gap-2">
        {QUICK_QUESTIONS.map((q) => (
          <button
            key={q}
            type="button"
            onClick={() => void sendMessage(q)}
            className="rounded-full border border-[#163C35]/15 bg-white px-3 py-1.5 text-xs font-medium text-[#163C35] hover:bg-[#C9E7D7]/45 cursor-pointer"
          >
            {q}
          </button>
        ))}
      </div>

      <Card className="flex flex-col h-[540px] p-0 overflow-hidden">
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {turns.map((turn, idx) => (
            <div
              key={idx}
              className={turn.role === 'user' ? 'flex justify-end' : 'flex justify-start'}
            >
              <div
                className={
                  turn.role === 'user'
                    ? 'max-w-[82%] rounded-2xl rounded-tr-sm bg-[#163C35] text-[#F2F4EC] px-4 py-3 text-sm'
                    : 'max-w-[88%] rounded-2xl rounded-tl-sm bg-[#F2F4EC] text-[#1E2522] px-4 py-3 text-sm space-y-2.5'
                }
              >
                <p className="leading-relaxed">{turn.content}</p>

                {turn.meta && (
                  <div className="border-t border-[#163C35]/10 pt-2.5 space-y-2 text-xs text-[#7D8781]">
                    <p>
                      <strong className="text-[#163C35]">Reasoning:</strong> {turn.meta.reasoning}
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {turn.meta.verifiedFactsUsed.map((fact, i) => (
                        <span
                          key={i}
                          className="rounded-md bg-white px-2 py-0.5 text-[11px] text-[#1E2522] border border-[#163C35]/10"
                        >
                          {fact}
                        </span>
                      ))}
                    </div>
                    {turn.meta.assumptionsOrGaps.length > 0 && (
                      <p className="flex items-start gap-1.5 text-[11px]">
                        <Info className="h-3.5 w-3.5 shrink-0 mt-0.5 text-[#163C35]" />
                        <span>{turn.meta.assumptionsOrGaps[0]}</span>
                      </p>
                    )}
                    {turn.meta.suggestedFollowUps.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {turn.meta.suggestedFollowUps.map((f, i) => (
                          <button
                            key={i}
                            type="button"
                            onClick={() => void sendMessage(f)}
                            className="rounded-full bg-[#C9E7D7]/60 text-[#163C35] px-2.5 py-0.5 text-[11px] font-medium hover:bg-[#C9E7D7] cursor-pointer"
                          >
                            {f}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          ))}
          {loading && (
            <div className="text-xs text-[#7D8781] flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5 animate-pulse text-[#163C35]" />
              Thinking with your environmental context...
            </div>
          )}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            void sendMessage(input);
          }}
          className="border-t border-[#163C35]/10 bg-white p-3 flex items-center gap-2"
        >
          <input
            aria-label="Ask BreatheWise a question"
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about workouts, commuting, windows, or low-cost protection..."
            className="flex-1 h-10 rounded-xl border border-[#163C35]/15 px-3.5 text-sm bg-[#F2F4EC]/40 focus:outline-none focus:ring-2 focus:ring-[#163C35]/20"
          />
          <Button type="submit" disabled={loading || !input.trim()}>
            <Send className="h-4 w-4" />
            Send
          </Button>
        </form>
      </Card>
    </motion.div>
  );
}
