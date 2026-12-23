import { FormEvent, useState } from 'react';
import { Check, Info, Trash2, UserPlus } from 'lucide-react';
import { AVATAR_COLORS, levelFromXp } from '../lib/catalog';
import { PlayerProfile } from '../lib/types';

interface AccountPageProps {
  profiles: PlayerProfile[];
  activeProfile: PlayerProfile;
  onSwitchProfile: (id: string) => void;
  onCreateGuest: (nickname: string, gradeLabel: string, color: string) => void;
  onUpdateProfile: (updates: { nickname: string; gradeLabel: string; avatarColor: string }) => void;
  onResetProgress: (profileId: string) => void;
}

export default function AccountPage({
  profiles,
  activeProfile,
  onSwitchProfile,
  onCreateGuest,
  onUpdateProfile,
  onResetProgress,
}: AccountPageProps) {
  const [newName, setNewName] = useState('');
  const [newGrade, setNewGrade] = useState('Grade 8');
  const [newColor, setNewColor] = useState(AVATAR_COLORS[1]);
  const [createError, setCreateError] = useState('');
  const [createSuccess, setCreateSuccess] = useState('');

  const [editName, setEditName] = useState(activeProfile.nickname);
  const [editGrade, setEditGrade] = useState(activeProfile.gradeLabel);
  const [editColor, setEditColor] = useState(activeProfile.avatarColor);
  const [editMsg, setEditMsg] = useState('');

  const [confirmReset, setConfirmReset] = useState(false);

  const handleCreate = (e: FormEvent) => {
    e.preventDefault();
    const clean = newName.trim();
    if (clean.length < 2) {
      setCreateError('Please enter a nickname with at least 2 characters.');
      setCreateSuccess('');
      return;
    }
    setCreateError('');
    onCreateGuest(clean, newGrade.trim() || 'Learner', newColor);
    setNewName('');
    setCreateSuccess(`Created local guest profile "${clean}" and switched to it.`);
  };

  const handleSaveEdit = (e: FormEvent) => {
    e.preventDefault();
    if (editName.trim().length < 2) return;
    onUpdateProfile({
      nickname: editName.trim(),
      gradeLabel: editGrade.trim() || 'Learner',
      avatarColor: editColor,
    });
    setEditMsg('Profile saved to LocalStorage.');
    setTimeout(() => setEditMsg(''), 2500);
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <h1 className="font-display text-3xl font-extrabold text-[#172038] sm:text-4xl">
        Guest Profiles & Account Notice
      </h1>
      <p className="mt-1.5 text-sm text-[#52607D]">
        No registration is required to play GameMind AI. Create or switch local guest profiles on
        this browser.
      </p>

      {/* Honest Cloud Account Disclaimer */}
      <div className="mt-5 flex items-start gap-3 rounded-2xl border-2 border-[#172038] bg-amber-50 p-4 text-xs leading-relaxed text-[#172038]">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
        <div>
          <strong>Cloud accounts are not enabled:</strong> This app runs with browser-local guest
          profiles stored in LocalStorage. Backend login, passwords, and cross-device cloud sync
          are intentionally disabled rather than simulated. If you would like real cloud sign-in
          and database sync, you can enable Firebase or Cloud SQL in the workspace.
        </div>
      </div>

      <div className="mt-7 grid gap-6 lg:grid-cols-2">
        {/* Edit active profile */}
        <form onSubmit={handleSaveEdit} className="arcade-card rounded-3xl p-6">
          <h2 className="font-display text-xl font-extrabold text-[#172038]">
            Active Guest Profile
          </h2>
          <div className="mt-4 space-y-4">
            <div>
              <label className="mb-1 block text-xs font-bold text-[#172038]">Nickname</label>
              <input
                type="text"
                maxLength={28}
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                className="w-full rounded-xl border-2 border-[#172038] bg-[#F4F7FF] px-3.5 py-2.5 text-sm font-semibold text-[#172038]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-[#172038]">Class / Label</label>
              <input
                type="text"
                maxLength={24}
                value={editGrade}
                onChange={(e) => setEditGrade(e.target.value)}
                className="w-full rounded-xl border-2 border-[#172038] bg-[#F4F7FF] px-3.5 py-2.5 text-sm font-semibold text-[#172038]"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-bold text-[#172038]">Avatar Color</label>
              <div className="flex flex-wrap gap-2">
                {AVATAR_COLORS.map((hex) => (
                  <button
                    key={hex}
                    type="button"
                    aria-label={`Select color ${hex}`}
                    onClick={() => setEditColor(hex)}
                    className={`flex h-9 w-9 items-center justify-center rounded-xl border-2 border-[#172038] cursor-pointer ${
                      editColor === hex ? 'ring-2 ring-offset-2 ring-[#172038]' : ''
                    }`}
                    style={{ backgroundColor: hex }}
                  >
                    {editColor === hex && <Check className="h-4 w-4 text-white" />}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <button
                type="submit"
                className="arcade-btn rounded-xl bg-[#6C47FF] px-5 py-2.5 text-sm font-bold text-white cursor-pointer"
              >
                Save Changes
              </button>
              {editMsg && <span className="text-xs font-bold text-emerald-700">{editMsg}</span>}
            </div>
          </div>

          <div className="mt-6 border-t border-slate-200 pt-4">
            {!confirmReset ? (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-rose-600 hover:underline cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Reset this profile’s scores & XP</span>
              </button>
            ) : (
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="font-semibold text-rose-700">Clear all saved sessions?</span>
                <button
                  type="button"
                  onClick={() => {
                    onResetProgress(activeProfile.id);
                    setConfirmReset(false);
                  }}
                  className="arcade-btn rounded-lg bg-rose-600 px-3 py-1 font-bold text-white cursor-pointer"
                >
                  Confirm Reset
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="font-semibold text-[#52607D] cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        </form>

        {/* Create new guest profile */}
        <form onSubmit={handleCreate} className="arcade-card rounded-3xl p-6">
          <div className="flex items-center gap-2">
            <UserPlus className="h-5 w-5 text-[#2563EB]" />
            <h2 className="font-display text-xl font-extrabold text-[#172038]">
              Add Local Guest Profile
            </h2>
          </div>
          <p className="mt-1 text-xs text-[#52607D]">
            Great for classrooms or families sharing one browser.
          </p>

          <div className="mt-4 space-y-4">
            <div>
              <label className="mb-1 block text-xs font-bold text-[#172038]">New Nickname</label>
              <input
                type="text"
                maxLength={28}
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="e.g., Alex K"
                className="w-full rounded-xl border-2 border-[#172038] bg-[#F4F7FF] px-3.5 py-2.5 text-sm font-semibold text-[#172038]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-[#172038]">Class / Grade</label>
              <input
                type="text"
                maxLength={24}
                value={newGrade}
                onChange={(e) => setNewGrade(e.target.value)}
                className="w-full rounded-xl border-2 border-[#172038] bg-[#F4F7FF] px-3.5 py-2.5 text-sm font-semibold text-[#172038]"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-bold text-[#172038]">Badge Color</label>
              <div className="flex flex-wrap gap-2">
                {AVATAR_COLORS.map((hex) => (
                  <button
                    key={hex}
                    type="button"
                    aria-label={`Choose color ${hex}`}
                    onClick={() => setNewColor(hex)}
                    className={`flex h-9 w-9 items-center justify-center rounded-xl border-2 border-[#172038] cursor-pointer ${
                      newColor === hex ? 'ring-2 ring-offset-2 ring-[#172038]' : ''
                    }`}
                    style={{ backgroundColor: hex }}
                  >
                    {newColor === hex && <Check className="h-4 w-4 text-white" />}
                  </button>
                ))}
              </div>
            </div>

            {createError && <p className="text-xs font-bold text-rose-600">{createError}</p>}
            {createSuccess && <p className="text-xs font-bold text-emerald-700">{createSuccess}</p>}

            <button
              type="submit"
              className="arcade-btn rounded-xl bg-[#FACC15] px-5 py-2.5 text-sm font-extrabold text-[#172038] cursor-pointer"
            >
              Create Profile
            </button>
          </div>
        </form>
      </div>

      {/* Switcher */}
      <div className="arcade-card mt-6 rounded-3xl p-6">
        <h2 className="font-display text-xl font-extrabold text-[#172038]">
          Saved Profiles on This Browser ({profiles.length})
        </h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {profiles.map((p) => {
            const isActive = p.id === activeProfile.id;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  onSwitchProfile(p.id);
                  setEditName(p.nickname);
                  setEditGrade(p.gradeLabel);
                  setEditColor(p.avatarColor);
                }}
                className={`flex items-center gap-3 rounded-2xl border-2 p-4 text-left cursor-pointer ${
                  isActive
                    ? 'border-[#172038] bg-purple-50 shadow-[0_3px_0_0_#172038]'
                    : 'border-slate-300 bg-white hover:border-[#172038]'
                }`}
              >
                <span
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border-2 border-[#172038] text-xs font-extrabold text-white"
                  style={{ backgroundColor: p.avatarColor }}
                >
                  {p.avatarInitials}
                </span>
                <div className="min-w-0">
                  <div className="truncate text-sm font-extrabold text-[#172038]">
                    {p.nickname} {isActive ? '· Active' : ''}
                  </div>
                  <div className="text-xs text-[#52607D] tabular-nums">
                    Lv.{levelFromXp(p.xp).level} · {p.xp} XP
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
