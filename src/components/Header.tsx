import { RotateCcw } from 'lucide-react';
import type { AppTab } from '../types/pose';

interface HeaderProps {
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
  onRequestReset: () => void;
  poolCount: number;
  picksCount: number;
}

export function Header({
  activeTab,
  onSelectTab,
  onRequestReset,
  poolCount,
  picksCount,
}: HeaderProps) {
  const linkClass = (tab: AppTab) =>
    `relative py-1 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E5392B] ${
      activeTab === tab
        ? 'text-[#121316] after:absolute after:left-0 after:right-0 after:-bottom-[17px] after:h-[2px] after:bg-[#E5392B]'
        : 'text-[#62656E] hover:text-[#121316]'
    }`;

  return (
    <header className="sticky top-0 z-30 h-14 bg-[#F7F7F5]/92 backdrop-blur-md border-b border-[#E2E2DC] safe-top">
      <div className="max-w-6xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-4 sm:gap-8">
        {/* Zone 1: Brand wordmark (single text element) */}
        <button
          type="button"
          onClick={() => onSelectTab('spinner')}
          className="font-display text-lg sm:text-xl font-bold tracking-tight text-[#121316] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E5392B]"
        >
          Pose Roulette
        </button>

        {/* Zone 2: Clean single-line text navigation links (desktop) */}
        <nav className="hidden sm:flex items-center gap-7" aria-label="Primary">
          <button type="button" onClick={() => onSelectTab('spinner')} className={linkClass('spinner')}>
            Spinner
          </button>
          <button type="button" onClick={() => onSelectTab('pool')} className={linkClass('pool')}>
            Pool ({poolCount})
          </button>
          <button type="button" onClick={() => onSelectTab('history')} className={linkClass('history')}>
            Picks ({picksCount})
          </button>
        </nav>

        {/* Zone 3: Single primary action */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onRequestReset}
            className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold text-[#121316] bg-white border border-[#DCDCD4] hover:bg-[#ECECE8] active:scale-[0.98] transition-all whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E5392B]"
          >
            <RotateCcw className="w-3.5 h-3.5 stroke-[2.2]" aria-hidden="true" />
            <span>Reset Game</span>
          </button>
        </div>
      </div>
    </header>
  );
}
