import { useRef, useState, type ChangeEvent } from 'react';
import { useQuestStore } from '../store/useQuestStore';
import { QuestIcon } from '../components/common/QuestIcon';
import { TactileButton } from '../components/common/TactileButton';

export function SettingsPage() {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const userName = useQuestStore((s) => s.userName);
  const settings = useQuestStore((s) => s.settings);
  const setUserName = useQuestStore((s) => s.setUserName);
  const updateSettings = useQuestStore((s) => s.updateSettings);
  const exportProgressJson = useQuestStore((s) => s.exportProgressJson);
  const importProgressJson = useQuestStore((s) => s.importProgressJson);
  const resetProgress = useQuestStore((s) => s.resetProgress);

  const [nameInput, setNameInput] = useState(userName);
  const [statusMessage, setStatusMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const handleSaveName = () => {
    setUserName(nameInput);
    setStatusMessage({
      type: 'success',
      text: `Saved adventurer name: ${nameInput.trim() || 'Adventurer'}`,
    });
  };

  const handleDownloadBackup = () => {
    const json = exportProgressJson();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `master-quest-backup-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
    setStatusMessage({
      type: 'success',
      text: 'Downloaded JSON progress backup file.',
    });
  };

  const handleCopyBackup = async () => {
    try {
      await navigator.clipboard.writeText(exportProgressJson());
      setStatusMessage({
        type: 'success',
        text: 'Copied JSON progress backup to clipboard.',
      });
    } catch {
      setStatusMessage({
        type: 'error',
        text: 'Clipboard access blocked. Use Download Backup instead.',
      });
    }
  };

  const handleFileImport = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const res = importProgressJson(text);
    if (res.ok) {
      setNameInput(useQuestStore.getState().userName);
      setStatusMessage({
        type: 'success',
        text: 'Progress backup restored successfully!',
      });
    } else {
      setStatusMessage({
        type: 'error',
        text: res.error ?? 'Failed to restore backup.',
      });
    }
    e.target.value = '';
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Header */}
      <div className="rounded-3xl bg-[var(--mq-surface)] border-2 border-[var(--mq-border)] p-5 sm:p-6 flex items-center gap-3.5">
        <div className="w-12 h-12 rounded-2xl bg-[#1CB0F6]/15 border-2 border-[#1CB0F6]/40 flex items-center justify-center text-[#1CB0F6]">
          <QuestIcon name="Sliders" className="w-6 h-6" />
        </div>
        <div>
          <h1 className="text-2xl font-black tracking-tight">
            Settings &amp; Progress Backup
          </h1>
          <p className="text-xs sm:text-sm font-semibold text-[var(--mq-text-muted)]">
            Customize your quest experience and export/import your local save
            file anytime.
          </p>
        </div>
      </div>

      {statusMessage && (
        <div
          className={`rounded-2xl px-4 py-3 border-2 text-sm font-bold flex items-center justify-between gap-2 ${
            statusMessage.type === 'success'
              ? 'bg-[#58CC02]/12 border-[#58CC02]/50 text-[#46A302] dark:text-[#7CE826]'
              : 'bg-[#FF4B4B]/12 border-[#FF4B4B]/50 text-[#CC3232] dark:text-[#FF7878]'
          }`}
        >
          <span>{statusMessage.text}</span>
          <button
            type="button"
            onClick={() => setStatusMessage(null)}
            className="cursor-pointer"
            aria-label="Dismiss message"
          >
            <QuestIcon name="X" className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Profile Name */}
      <section className="rounded-3xl bg-[var(--mq-surface)] border-2 border-[var(--mq-border)] p-5 sm:p-6 space-y-4">
        <h2 className="text-base font-black flex items-center gap-2">
          <QuestIcon name="User" className="w-5 h-5 text-[#58CC02]" />
          <span>Learner Profile</span>
        </h2>

        <div className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            value={nameInput}
            onChange={(e) => setNameInput(e.target.value)}
            placeholder="Your name (shown on Certificate)"
            aria-label="Learner display name"
            className="flex-1 rounded-2xl border-2 border-[var(--mq-border)] focus:border-[#1CB0F6] bg-[var(--mq-surface-muted)]/60 px-4 py-2.5 text-sm font-bold outline-none"
          />
          <TactileButton variant="blue" size="sm" onClick={handleSaveName}>
            <QuestIcon name="Check" className="w-4 h-4" />
            <span>Save Name</span>
          </TactileButton>
        </div>
      </section>

      {/* Preferences */}
      <section className="rounded-3xl bg-[var(--mq-surface)] border-2 border-[var(--mq-border)] p-5 sm:p-6 space-y-4">
        <h2 className="text-base font-black flex items-center gap-2">
          <QuestIcon name="Settings" className="w-5 h-5 text-[#1CB0F6]" />
          <span>Quest Preferences</span>
        </h2>

        <div className="divide-y divide-[var(--mq-border)]">
          {/* Theme */}
          <div className="py-3.5 flex items-center justify-between gap-4">
            <div>
              <div className="text-sm font-black">Color Theme</div>
              <div className="text-xs font-semibold text-[var(--mq-text-muted)]">
                Light Duolingo default or Dark mode beside VS Code.
              </div>
            </div>
            <TactileButton
              size="sm"
              variant="neutral"
              onClick={() =>
                updateSettings({
                  theme: settings.theme === 'dark' ? 'light' : 'dark',
                })
              }
            >
              <QuestIcon
                name={settings.theme === 'dark' ? 'Sun' : 'Moon'}
                className="w-4 h-4"
              />
              <span>
                {settings.theme === 'dark' ? 'Switch to Light' : 'Switch to Dark'}
              </span>
            </TactileButton>
          </div>

          {/* Unlock Mode */}
          <div className="py-3.5 flex items-center justify-between gap-4">
            <div>
              <div className="text-sm font-black">Progression Mode</div>
              <div className="text-xs font-semibold text-[var(--mq-text-muted)]">
                Guided Path unlocks sequentially; Free Explore opens all 40 days
                &amp; 16 projects.
              </div>
            </div>
            <TactileButton
              size="sm"
              variant={settings.unlockMode === 'free' ? 'amber' : 'neutral'}
              onClick={() =>
                updateSettings({
                  unlockMode:
                    settings.unlockMode === 'guided' ? 'free' : 'guided',
                })
              }
            >
              <QuestIcon
                name={settings.unlockMode === 'guided' ? 'Lock' : 'Unlock'}
                className="w-4 h-4"
              />
              <span>
                {settings.unlockMode === 'guided'
                  ? 'Guided Path'
                  : 'Free Explore'}
              </span>
            </TactileButton>
          </div>

          {/* Anti-Copy Coach */}
          <div className="py-3.5 flex items-center justify-between gap-4">
            <div>
              <div className="text-sm font-black">Anti-Copy Coach Reminder</div>
              <div className="text-xs font-semibold text-[var(--mq-text-muted)]">
                Shows a gentle reminder if you copy solution code (Golden Rule
                #1).
              </div>
            </div>
            <TactileButton
              size="sm"
              variant={settings.copyCoachEnabled ? 'green' : 'neutral'}
              onClick={() =>
                updateSettings({
                  copyCoachEnabled: !settings.copyCoachEnabled,
                })
              }
            >
              <span>{settings.copyCoachEnabled ? 'Enabled' : 'Disabled'}</span>
            </TactileButton>
          </div>

          {/* Weekend Freeze */}
          <div className="py-3.5 flex items-center justify-between gap-4">
            <div>
              <div className="text-sm font-black">Weekend Streak Freeze</div>
              <div className="text-xs font-semibold text-[var(--mq-text-muted)]">
                Protects your daily streak if you take Saturday or Sunday off.
              </div>
            </div>
            <TactileButton
              size="sm"
              variant={settings.weekendFreezeEnabled ? 'blue' : 'neutral'}
              onClick={() =>
                updateSettings({
                  weekendFreezeEnabled: !settings.weekendFreezeEnabled,
                })
              }
            >
              <QuestIcon name="Snowflake" className="w-4 h-4" />
              <span>
                {settings.weekendFreezeEnabled ? 'Active' : 'Off'}
              </span>
            </TactileButton>
          </div>
        </div>
      </section>

      {/* Backup & Restore */}
      <section className="rounded-3xl bg-[var(--mq-surface)] border-2 border-[var(--mq-border)] p-5 sm:p-6 space-y-4">
        <h2 className="text-base font-black flex items-center gap-2">
          <QuestIcon name="FileJson" className="w-5 h-5 text-[#FF9600]" />
          <span>Backup &amp; Restore Progress (Local-First)</span>
        </h2>
        <p className="text-xs font-semibold text-[var(--mq-text-muted)]">
          All XP, streaks, notes, and checklists are saved in your browser.
          Export a JSON backup to transfer between desktop and mobile.
        </p>

        <div className="flex flex-wrap gap-3">
          <TactileButton size="sm" variant="blue" onClick={handleDownloadBackup}>
            <QuestIcon name="Download" className="w-4 h-4" />
            <span>Export JSON Backup</span>
          </TactileButton>

          <TactileButton size="sm" variant="neutral" onClick={handleCopyBackup}>
            <QuestIcon name="Copy" className="w-4 h-4" />
            <span>Copy JSON</span>
          </TactileButton>

          <TactileButton
            size="sm"
            variant="amber"
            onClick={() => fileInputRef.current?.click()}
          >
            <QuestIcon name="Upload" className="w-4 h-4" />
            <span>Import JSON Backup</span>
          </TactileButton>

          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={handleFileImport}
            className="hidden"
          />
        </div>

        {/* Danger Zone */}
        <div className="pt-4 mt-4 border-t border-[var(--mq-border)] flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs font-bold text-[var(--mq-text-muted)]">
            Want a completely fresh Day 1 run?
          </span>

          {!confirmReset ? (
            <TactileButton
              size="sm"
              variant="neutral"
              onClick={() => setConfirmReset(true)}
            >
              <QuestIcon name="Trash2" className="w-4 h-4 text-[#FF4B4B]" />
              <span>Reset All Progress</span>
            </TactileButton>
          ) : (
            <div className="flex items-center gap-2">
              <TactileButton
                size="sm"
                variant="crimson"
                onClick={() => {
                  resetProgress();
                  setNameInput('Adventurer');
                  setConfirmReset(false);
                  setStatusMessage({
                    type: 'success',
                    text: 'Progress reset to Day 1.',
                  });
                }}
              >
                <span>Confirm Reset</span>
              </TactileButton>
              <TactileButton
                size="sm"
                variant="neutral"
                onClick={() => setConfirmReset(false)}
              >
                <span>Cancel</span>
              </TactileButton>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
