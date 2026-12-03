import React from 'react';
import { Flame } from 'lucide-react';

export type AppView = 'arena' | 'dashboard' | 'progression' | 'studio';

interface TopBarProps {
  activeView: AppView;
  onNavigate: (view: AppView) => void;
  onStartDailyChallenge: () => void;
  dailyCompleted: boolean;
  inActiveSession: boolean;
}

export const TopBar: React.FC<TopBarProps> = ({
  activeView,
  onNavigate,
  onStartDailyChallenge,
  dailyCompleted,
  inActiveSession,
}) => {
  const navItems: Array<{ id: AppView; label: string }> = [
    { id: 'arena', label: 'Arena' },
    { id: 'dashboard', label: 'Dashboard' },
    { id: 'progression', label: 'Progression' },
    { id: 'studio', label: 'Note Studio' },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-[#2E2A24] bg-[#11100E]/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-8 px-6 py-4">
        {/* Zone 1: Single text element wordmark */}
        <button
          type="button"
          onClick={() => onNavigate('arena')}
          className="font-display text-lg font-semibold tracking-tight text-[#F3EFE6] hover:text-[#D99B26] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D99B26]"
        >
          Exam Recall Arena
        </button>

        {/* Zone 2: Clean single-line text navigation links */}
        <nav className="hidden md:flex items-center gap-7" aria-label="Primary navigation">
          {navItems.map((item) => {
            const isActive = activeView === item.id && !inActiveSession;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`relative py-1 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D99B26] ${
                  isActive
                    ? 'text-[#F3EFE6]'
                    : 'text-[#A69E92] hover:text-[#F3EFE6]'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-[17px] h-[2px] bg-[#D99B26]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single primary action button */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onStartDailyChallenge}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D99B26] ${
              dailyCompleted
                ? 'border border-[#2E2A24] bg-[#1A1815] text-[#F3EFE6] hover:border-[#D99B26]/60'
                : 'bg-[#D99B26] text-[#11100E] hover:bg-[#E5AC3B]'
            }`}
          >
            <Flame className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{dailyCompleted ? 'Daily Complete' : 'Daily Challenge'}</span>
          </button>
        </div>
      </div>

      {/* Compact mobile nav bar */}
      <nav
        className="flex md:hidden items-center justify-between border-t border-[#2E2A24] px-4 py-2"
        aria-label="Mobile navigation"
      >
        {navItems.map((item) => {
          const isActive = activeView === item.id && !inActiveSession;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              className={`px-2 py-1 text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer ${
                isActive ? 'text-[#D99B26]' : 'text-[#A69E92]'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </nav>
    </header>
  );
};
