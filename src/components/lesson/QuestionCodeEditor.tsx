import { useState, type KeyboardEvent } from 'react';
import { QuestIcon } from '../common/QuestIcon';

interface QuestionCodeEditorProps {
  questionId: string;
  initialCode: string;
  initialLanguage?: 'python' | 'c';
  hasC?: boolean;
  onSave: (questionId: string, code: string, language: 'python' | 'c') => void;
}

export function QuestionCodeEditor({
  questionId,
  initialCode,
  initialLanguage = 'python',
  hasC = false,
  onSave,
}: QuestionCodeEditorProps) {
  const [code, setCode] = useState(initialCode);
  const [language, setLanguage] = useState<'python' | 'c'>(initialLanguage);

  const lines = Math.max(6, code.split('\n').length);

  const handleChange = (nextCode: string) => {
    setCode(nextCode);
    onSave(questionId, nextCode, language);
  };

  const handleLanguageChange = (nextLang: 'python' | 'c') => {
    setLanguage(nextLang);
    if (code.length > 0) {
      onSave(questionId, code, nextLang);
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key !== 'Tab') return;
    e.preventDefault();
    const el = e.currentTarget;
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const indent = '    ';
    const nextCode = code.slice(0, start) + indent + code.slice(end);
    handleChange(nextCode);
    requestAnimationFrame(() => {
      el.selectionStart = start + indent.length;
      el.selectionEnd = start + indent.length;
    });
  };

  return (
    <div className="rounded-2xl overflow-hidden border-2 border-[#2C4350] bg-[#0B1522] text-slate-100">
      {/* Editor Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2 bg-[#132235] border-b border-[#243B55] text-xs font-bold text-slate-300">
        <div className="flex items-center gap-2">
          <QuestIcon name="Terminal" className="w-3.5 h-3.5 text-[#58CC02]" />
          <span className="uppercase tracking-wider">My Code</span>
          {code.trim().length > 0 && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#58CC02]/20 text-[#7CE826] text-[10px] font-black">
              <QuestIcon name="Check" className="w-3 h-3" />
              <span>Saved</span>
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          {hasC && (
            <div className="inline-flex rounded-lg bg-[#0B1522] p-0.5 border border-[#243B55]">
              <button
                type="button"
                onClick={() => handleLanguageChange('python')}
                className={`px-2 py-0.5 rounded-md text-[11px] font-black cursor-pointer transition-colors ${
                  language === 'python'
                    ? 'bg-[#1CB0F6] text-white'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Python
              </button>
              <button
                type="button"
                onClick={() => handleLanguageChange('c')}
                className={`px-2 py-0.5 rounded-md text-[11px] font-black cursor-pointer transition-colors ${
                  language === 'c'
                    ? 'bg-[#1CB0F6] text-white'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                C
              </button>
            </div>
          )}

          {code.length > 0 && (
            <button
              type="button"
              onClick={() => handleChange('')}
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] text-slate-400 hover:text-[#FF7878] hover:bg-white/5 cursor-pointer transition-colors"
              aria-label={`Clear saved code for ${questionId}`}
            >
              <QuestIcon name="Trash2" className="w-3 h-3" />
              <span>Clear</span>
            </button>
          )}
        </div>
      </div>

      {/* Editor Body with Line Numbers */}
      <div className="flex font-mono text-xs sm:text-sm leading-relaxed">
        <div
          aria-hidden="true"
          className="select-none py-3 pl-3 pr-2 text-right text-[11px] text-slate-500 bg-[#0D1A2B] border-r border-[#1D3148] min-w-9"
        >
          {Array.from({ length: lines }).map((_, idx) => (
            <div key={idx}>{idx + 1}</div>
          ))}
        </div>

        <textarea
          value={code}
          onChange={(e) => handleChange(e.target.value)}
          onKeyDown={handleKeyDown}
          rows={Math.min(16, Math.max(6, lines))}
          spellCheck={false}
          autoCapitalize="off"
          autoCorrect="off"
          aria-label={`Code editor for ${questionId}`}
          placeholder={
            language === 'c'
              ? '// Write or paste your C solution here to keep track of what you coded...'
              : '# Write or paste your Python solution here to keep track of what you coded...'
          }
          className="flex-1 w-full bg-transparent text-slate-100 placeholder:text-slate-500 p-3 outline-none resize-y font-mono leading-relaxed"
        />
      </div>

      <div className="px-4 py-1.5 bg-[#101D2E] border-t border-[#1D3148] flex items-center justify-between text-[11px] text-slate-400 font-semibold">
        <span>Tab inserts 4 spaces &bull; Auto-saved locally</span>
        <span>
          {code.split('\n').length} line{code.split('\n').length === 1 ? '' : 's'}
        </span>
      </div>
    </div>
  );
}
