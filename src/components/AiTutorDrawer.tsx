import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Bot, FlaskConical, Loader2, Send, Sparkles, Trash2, X } from 'lucide-react';
import { ExperimentConfig, LabMode, RigState } from '../types/lab';
import { useI18n } from '../i18n/I18nContext';

interface TutorMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  isError?: boolean;
}

interface AiTutorDrawerProps {
  open: boolean;
  onClose: () => void;
  experiment: ExperimentConfig;
  rigState: RigState;
  labMode: LabMode;
}

/**
 * Lightweight, XSS-safe markdown renderer using pure React elements
 * (supports **bold**, `inline code`, and bullet lines).
 */
function renderFormattedLine(line: string, lineKey: string): React.ReactNode {
  const parts = line.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return (
    <React.Fragment key={lineKey}>
      {parts.map((part, idx) => {
        if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
          return (
            <strong key={idx} className="font-semibold text-white">
              {part.slice(2, -2)}
            </strong>
          );
        }
        if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
          return (
            <code
              key={idx}
              dir="ltr"
              className="px-1 py-0.5 rounded bg-slate-800 text-cyan-300 font-mono-tabular text-[11px]"
            >
              {part.slice(1, -1)}
            </code>
          );
        }
        return <React.Fragment key={idx}>{part}</React.Fragment>;
      })}
    </React.Fragment>
  );
}

function FormattedTutorText({ text }: { text: string }) {
  const lines = text.split('\n');
  return (
    <div className="space-y-1.5 leading-relaxed">
      {lines.map((raw, i) => {
        const line = raw.trim();
        if (!line) return <div key={i} className="h-1" />;
        const bulletMatch = line.match(/^[-*•]\s+(.*)$/);
        if (bulletMatch) {
          return (
            <div key={i} className="flex items-start gap-2 pl-1">
              <span className="text-cyan-400 mt-1 shrink-0">•</span>
              <span className="min-w-0 flex-1">{renderFormattedLine(bulletMatch[1], `l-${i}`)}</span>
            </div>
          );
        }
        return <p key={i}>{renderFormattedLine(line, `l-${i}`)}</p>;
      })}
    </div>
  );
}

export const AiTutorDrawer: React.FC<AiTutorDrawerProps> = ({
  open,
  onClose,
  experiment,
  rigState,
  labMode,
}) => {
  const { t, languageOption } = useI18n();
  const [messages, setMessages] = useState<TutorMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const endRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const quickPrompts = useMemo(() => {
    if (experiment.discipline === 'Chemistry' && experiment.reagentVolumes?.length) {
      return [
        'How many mL of each reagent should I add?',
        'Explain the chemical reaction and color change',
        'Walk me through the next step',
        'Give me 2 likely viva questions',
      ];
    }
    return [
      'Walk me through the next step',
      'Explain the formula used here',
      'Common mistakes to avoid',
      'Give me 2 likely viva questions',
    ];
  }, [experiment.discipline, experiment.reagentVolumes]);

  // Reset welcome message context when user switches experiment
  useEffect(() => {
    setMessages([
      {
        id: `welcome-${experiment.id}`,
        role: 'assistant',
        text:
          labMode === 'exam'
            ? `Exam Coach active for **${experiment.shortTitle}**. I can explain concepts, formulas, safety rules, and reagent volumes without giving away hidden exam answers.`
            : `Hi! I'm your **OmniLab AI Tutor** for **${experiment.shortTitle}**. Ask me about reagent volumes (mL), procedure steps, formulas, or viva preparation.`,
      },
    ]);
  }, [experiment.id, experiment.shortTitle, labMode]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading, open]);

  useEffect(() => {
    if (open) {
      window.setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [open]);

  const sendMessage = async (rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed || loading) return;

    const userMsg: TutorMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: trimmed,
    };

    const nextHistory = [...messages.filter((m) => !m.isError), userMsg].slice(-12);
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const readouts = experiment.getLiveReadout(rigState).map((r) => `${r.label}: ${r.value}`);
      const res = await fetch('/api/tutor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          labMode,
          languageName: languageOption.name,
          messages: nextHistory.map((m) => ({ role: m.role, text: m.text })),
          experiment: {
            title: experiment.title,
            discipline: experiment.discipline,
            summary: experiment.summary,
            formula: labMode === 'exam' ? '' : experiment.formulaLabel,
            steps: experiment.steps.map((s) => s.instruction),
            reagentVolumes: (experiment.reagentVolumes ?? []).map((rv) => ({
              reagent: rv.reagent,
              volume: rv.volume,
            })),
            liveReadouts: readouts,
          },
        }),
      });

      const contentType = res.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) {
        throw new Error(
          'AI Tutor backend (/api/tutor) is not available on this host. Open the full-stack server URL or deploy with the Express backend enabled.'
        );
      }

      const data = (await res.json()) as { reply?: string; error?: string };
      if (!res.ok || !data.reply) {
        throw new Error(data.error || 'Could not get a response from the AI Tutor.');
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          text: data.reply!,
        },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          role: 'assistant',
          isError: true,
          text: err instanceof Error ? err.message : 'Network error reaching the AI Tutor.',
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  if (!open) return null;

  return (
    <aside
      dir={languageOption.dir}
      className="no-print fixed top-14 right-0 bottom-0 z-40 w-[385px] max-w-[96vw] bg-[#0b1120]/97 border-l border-slate-700/90 shadow-2xl flex flex-col"
    >
      {/* Header */}
      <div className="px-4 py-3 border-b border-slate-800 bg-slate-950/80 flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-500 to-indigo-500 flex items-center justify-center shrink-0">
            <Sparkles className="w-4 h-4 text-white" />
          </div>
          <div className="min-w-0">
            <div className="text-sm font-semibold text-white flex items-center gap-1.5">
              <span className="truncate">{t('aiTutorTitle')}</span>
              <span
                className={`text-[10px] font-medium px-1.5 py-0.5 rounded border shrink-0 ${
                  labMode === 'exam'
                    ? 'bg-rose-950 border-rose-700/70 text-rose-300'
                    : 'bg-emerald-950 border-emerald-700/70 text-emerald-300'
                }`}
              >
                {labMode === 'exam' ? 'Coach' : 'Practice'}
              </span>
            </div>
            <div className="text-[11px] text-slate-400 truncate">{experiment.shortTitle}</div>
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() =>
              setMessages([
                {
                  id: `reset-${Date.now()}`,
                  role: 'assistant',
                  text: `Chat cleared. Ask anything about **${experiment.shortTitle}**!`,
                },
              ])
            }
            title={t('aiTutorClear')}
            className="p-1.5 rounded-md text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
          >
            <Trash2 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={onClose}
            title="Close AI Tutor"
            className="p-1.5 rounded-md text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Quick Chemistry Reagent Volume Hint Pill */}
      {experiment.reagentVolumes && experiment.reagentVolumes.length > 0 && (
        <div className="px-3.5 py-2 border-b border-slate-800/80 bg-cyan-950/25 flex items-center gap-2 text-[11px] text-cyan-200 shrink-0">
          <FlaskConical className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
          <span className="truncate">
            {experiment.reagentVolumes.length} exact reagent volumes loaded for this experiment
          </span>
        </div>
      )}

      {/* Messages Area */}
      <div className="flex-1 min-h-0 overflow-y-auto lab-scroll p-3.5 space-y-3">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[88%] rounded-xl px-3.5 py-2.5 text-xs ${
                msg.role === 'user'
                  ? 'bg-cyan-600 text-white rounded-br-sm'
                  : msg.isError
                    ? 'bg-rose-950/80 border border-rose-700/70 text-rose-200 rounded-bl-sm'
                    : 'bg-slate-900 border border-slate-800 text-slate-200 rounded-bl-sm'
              }`}
            >
              {msg.role === 'assistant' && !msg.isError && (
                <div className="flex items-center gap-1 text-[10px] font-semibold text-cyan-400 mb-1">
                  <Bot className="w-3 h-3" />
                  <span>{t('aiTutorTitle')}</span>
                </div>
              )}
              <FormattedTutorText text={msg.text} />
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex justify-start">
            <div className="bg-slate-900 border border-slate-800 rounded-xl rounded-bl-sm px-3.5 py-2.5 text-xs text-slate-300 flex items-center gap-2">
              <Loader2 className="w-3.5 h-3.5 animate-spin text-cyan-400" />
              <span>{t('aiTutorThinking')}</span>
            </div>
          </div>
        )}
        <div ref={endRef} />
      </div>

      {/* Quick Starter Chips */}
      <div className="px-3.5 pt-2 pb-1.5 border-t border-slate-800/80 bg-slate-950/40 flex flex-wrap gap-1.5 shrink-0">
        {quickPrompts.map((prompt) => (
          <button
            key={prompt}
            type="button"
            disabled={loading}
            onClick={() => void sendMessage(prompt)}
            className="text-[10.5px] px-2.5 py-1 rounded-full bg-slate-900 hover:bg-slate-800 border border-slate-700/80 text-slate-300 hover:text-white transition-colors disabled:opacity-50 cursor-pointer"
          >
            {prompt}
          </button>
        ))}
      </div>

      {/* Input Bar */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void sendMessage(input);
        }}
        className="p-3 bg-slate-950/90 border-t border-slate-800 flex items-center gap-2 shrink-0"
      >
        <input
          ref={inputRef}
          type="text"
          maxLength={600}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={t('aiTutorPlaceholder')}
          className="flex-1 min-w-0 px-3 py-2 text-xs bg-slate-900 border border-slate-700 rounded-lg text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-cyan-500"
        />
        <button
          type="submit"
          disabled={loading || !input.trim()}
          className="px-3 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 disabled:opacity-50 disabled:cursor-not-allowed text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer shrink-0"
        >
          <Send className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">{t('aiTutorSend')}</span>
        </button>
      </form>
    </aside>
  );
};
