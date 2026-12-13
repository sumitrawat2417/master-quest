import { useState } from 'react';
import { Highlight, themes } from 'prism-react-renderer';
import { useQuestStore } from '../../store/useQuestStore';
import { QuestIcon } from './QuestIcon';

interface CodeBlockProps {
  code: string;
  language?: string;
  discourageCopy?: boolean;
  label?: string;
}

export function CodeBlock({
  code,
  language = 'python',
  discourageCopy = false,
  label,
}: CodeBlockProps) {
  const copyCoachEnabled = useQuestStore((s) => s.settings.copyCoachEnabled);
  const [coachTipVisible, setCoachTipVisible] = useState(false);

  const normalizedLang =
    language === 'py' ? 'python' : language === 'c' ? 'c' : language || 'text';

  const handleCopy = () => {
    if (discourageCopy && copyCoachEnabled) {
      setCoachTipVisible(true);
    }
  };

  return (
    <div className="rounded-2xl overflow-hidden border-2 border-[#2C4350] bg-[#0B1522] text-slate-100 my-3">
      {/* Code Header Bar */}
      <div className="flex items-center justify-between px-4 py-2 bg-[#132235] border-b border-[#243B55] text-xs font-bold text-slate-300">
        <span className="inline-flex items-center gap-2 uppercase tracking-wider">
          <QuestIcon name="Terminal" className="w-3.5 h-3.5 text-[#1CB0F6]" />
          <span>{label ?? normalizedLang}</span>
        </span>
        {discourageCopy && (
          <span className="inline-flex items-center gap-1.5 text-[11px] text-amber-300/90 font-semibold">
            <QuestIcon name="Lightbulb" className="w-3.5 h-3.5" />
            <span>Type every line yourself</span>
          </span>
        )}
      </div>

      {/* Anti-copy coach banner */}
      {coachTipVisible && (
        <div className="px-4 py-2.5 bg-amber-500/20 border-b border-amber-400/30 flex items-center justify-between gap-3 text-xs font-bold text-amber-200">
          <span className="flex items-center gap-2">
            <QuestIcon name="AlertTriangle" className="w-4 h-4 text-amber-300 shrink-0" />
            <span>
              Coach Tip: Typing the code yourself builds muscle memory! (You can
              disable this reminder in Settings.)
            </span>
          </span>
          <button
            type="button"
            onClick={() => setCoachTipVisible(false)}
            className="text-amber-200/80 hover:text-white cursor-pointer"
            aria-label="Dismiss tip"
          >
            <QuestIcon name="X" className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Highlighted Code */}
      <div onCopy={handleCopy} className="overflow-x-auto p-4 text-xs sm:text-sm leading-relaxed">
        <Highlight
          theme={themes.nightOwl}
          code={code.trimEnd()}
          language={normalizedLang}
        >
          {({ className, style, tokens, getLineProps, getTokenProps }) => (
            <pre
              className={`${className} font-mono m-0 bg-transparent`}
              style={{ ...style, backgroundColor: 'transparent' }}
            >
              {tokens.map((line, i) => (
                <div key={i} {...getLineProps({ line })}>
                  <span className="inline-block w-7 select-none text-slate-500 text-right pr-3 text-[11px]">
                    {i + 1}
                  </span>
                  {line.map((token, key) => (
                    <span key={key} {...getTokenProps({ token })} />
                  ))}
                </div>
              ))}
            </pre>
          )}
        </Highlight>
      </div>
    </div>
  );
}
