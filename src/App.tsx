import { useCallback, useEffect, useMemo, useState } from 'react';
import { Check, X } from 'lucide-react';
import { FullscreenViewer } from './components/FullscreenViewer';
import { Header } from './components/Header';
import { HistoryView } from './components/HistoryView';
import { PoolManager } from './components/PoolManager';
import { SpinnerStage } from './components/SpinnerStage';
import { DEFAULT_POSES } from './data/poses';
import type { AppTab, PoseItem, SessionState } from './types/pose';
import { SPIN_PICK_COUNT, TOTAL_ROUNDS } from './types/pose';
import { preloadBatchWithBudget } from './utils/imageOptimizer';
import { playGameComplete, playPickConfirm } from './utils/sound';
import {
  DEFAULT_SESSION_STATE,
  loadCustomPoses,
  loadDisabledDefaultIds,
  loadSessionState,
  saveCustomPoses,
  saveDisabledDefaultIds,
  saveSessionState,
} from './utils/storage';

/** Unbiased Fisher-Yates draw of `count` unique items */
function drawRandomUnique<T>(items: T[], count: number): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, Math.min(count, copy.length));
}

export default function App() {
  const [activeTab, setActiveTab] = useState<AppTab>('spinner');
  const [session, setSession] = useState<SessionState>(() => loadSessionState());
  const [customPoses, setCustomPoses] = useState<PoseItem[]>([]);
  const [disabledDefaultIds, setDisabledDefaultIds] = useState<string[]>(() =>
    loadDisabledDefaultIds()
  );

  const [fullscreenState, setFullscreenState] = useState<{
    poses: PoseItem[];
    index: number;
    allowPick: boolean;
  } | null>(null);

  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Load custom poses from IndexedDB / localStorage on mount
  useEffect(() => {
    let active = true;
    loadCustomPoses().then((loaded) => {
      if (active) setCustomPoses(loaded);
    });
    return () => {
      active = false;
    };
  }, []);

  // Persist session state on every change so refreshes never lose progress
  useEffect(() => {
    saveSessionState(session);
  }, [session]);

  useEffect(() => {
    saveDisabledDefaultIds(disabledDefaultIds);
  }, [disabledDefaultIds]);

  // All enabled poses in the pool
  const allActivePool = useMemo(() => {
    const enabledDefaults = DEFAULT_POSES.filter(
      (p) => !disabledDefaultIds.includes(p.id)
    );
    return [...customPoses, ...enabledDefaults];
  }, [customPoses, disabledDefaultIds]);

  // Remaining unused poses available for spins
  const remainingPool = useMemo(() => {
    const usedSet = new Set(session.usedPoseIds);
    return allActivePool.filter((p) => !usedSet.has(p.id));
  }, [allActivePool, session.usedPoseIds]);

  // Warm-preload remaining pool images in background for near-instant spins
  useEffect(() => {
    if (remainingPool.length === 0) return;
    const timer = window.setTimeout(() => {
      preloadBatchWithBudget(
        remainingPool.slice(0, 12).map((p) => p.src),
        2000
      );
    }, 150);
    return () => window.clearTimeout(timer);
  }, [remainingPool]);

  // Hydrate the current spin's PoseItems in exact drawn order
  const spinPoses = useMemo(() => {
    const byId = new Map(allActivePool.map((p) => [p.id, p]));
    return session.currentSpinIds
      .map((id) => byId.get(id))
      .filter((p): p is PoseItem => Boolean(p));
  }, [allActivePool, session.currentSpinIds]);

  // Auto-dismiss confirmation toast
  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 2600);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const handleSpin = useCallback(() => {
    if (remainingPool.length === 0 || session.phase === 'SPINNING') return;

    const picked = drawRandomUnique(remainingPool, SPIN_PICK_COUNT);
    const pickedIds = picked.map((p) => p.id);
    const winner = picked[Math.floor(Math.random() * picked.length)];

    // Preload the 8 selected images immediately while the ~2.3s wheel spin plays
    preloadBatchWithBudget(
      picked.map((p) => p.src),
      1500
    );

    setSession((prev) => ({
      ...prev,
      currentSpinIds: pickedIds,
      wheelWinnerId: winner ? winner.id : null,
      phase: 'SPINNING',
    }));
  }, [remainingPool, session.phase]);

  const handleSpinAnimationDone = useCallback(() => {
    setSession((prev) => {
      if (prev.phase !== 'SPINNING') return prev;
      return {
        ...prev,
        phase: 'RESULTS',
      };
    });
  }, []);

  const handlePickPose = useCallback(
    (poseId: string) => {
      const chosen = allActivePool.find((p) => p.id === poseId);
      if (!chosen) return;

      setFullscreenState(null);

      setSession((prev) => {
        if (prev.phase === 'COMPLETE') return prev;
        if (prev.usedPoseIds.includes(poseId)) return prev;

        const nextUsed = [...prev.usedPoseIds, poseId];
        const nextHistory = [
          ...prev.history,
          {
            round: prev.round,
            poseId: chosen.id,
            poseTitle: chosen.title,
            poseSrc: chosen.src,
            poseCue: chosen.cue,
            pickedAt: Date.now(),
          },
        ];

        const isLastRound = prev.round >= TOTAL_ROUNDS;

        if (isLastRound) {
          playGameComplete(prev.soundEnabled);
        } else {
          playPickConfirm(prev.soundEnabled);
        }

        return {
          ...prev,
          round: isLastRound ? TOTAL_ROUNDS : prev.round + 1,
          usedPoseIds: nextUsed,
          currentSpinIds: [],
          wheelWinnerId: null,
          phase: isLastRound ? 'COMPLETE' : 'IDLE',
          history: nextHistory,
        };
      });

      setToastMessage(
        session.round >= TOTAL_ROUNDS
          ? `Round ${TOTAL_ROUNDS} locked: ${chosen.title}`
          : `Round ${session.round} locked: ${chosen.title}`
      );
    },
    [allActivePool, session.round]
  );

  const handleToggleSound = useCallback(() => {
    setSession((prev) => ({
      ...prev,
      soundEnabled: !prev.soundEnabled,
    }));
  }, []);

  const performResetGame = useCallback(() => {
    setFullscreenState(null);
    setShowResetConfirm(false);
    setActiveTab('spinner');
    setSession((prev) => ({
      ...DEFAULT_SESSION_STATE,
      soundEnabled: prev.soundEnabled,
    }));
    setToastMessage('New 8-round session started');
  }, []);

  const handleRequestReset = useCallback(() => {
    if (session.usedPoseIds.length === 0 && session.currentSpinIds.length === 0) {
      performResetGame();
      return;
    }
    setShowResetConfirm(true);
  }, [session.usedPoseIds.length, session.currentSpinIds.length, performResetGame]);

  const handleAddCustomPoses = useCallback((added: PoseItem[]) => {
    setCustomPoses((prev) => {
      const next = [...added, ...prev];
      saveCustomPoses(next);
      return next;
    });
    setToastMessage(`Added ${added.length} ${added.length === 1 ? 'pose' : 'poses'} to pool`);
  }, []);

  const handleDeleteCustomPose = useCallback((id: string) => {
    setCustomPoses((prev) => {
      const next = prev.filter((p) => p.id !== id);
      saveCustomPoses(next);
      return next;
    });
    setSession((prev) => ({
      ...prev,
      currentSpinIds: prev.currentSpinIds.filter((pid) => pid !== id),
    }));
  }, []);

  const handleToggleDefaultPose = useCallback((id: string) => {
    setDisabledDefaultIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }, []);

  const handleRestoreDefaults = useCallback(() => {
    setDisabledDefaultIds([]);
    setToastMessage('All default studio poses restored');
  }, []);

  const mobileTabClass = (tab: AppTab) =>
    `flex-1 min-h-[44px] py-2 px-3 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
      activeTab === tab
        ? 'bg-white text-[#121316] shadow-xs'
        : 'text-[#62656E] hover:text-[#121316]'
    }`;

  return (
    <div className="min-h-dvh flex flex-col bg-[#F7F7F5] text-[#121316]">
      <Header
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onRequestReset={handleRequestReset}
        poolCount={remainingPool.length}
        picksCount={session.history.length}
      />

      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 pt-4 pb-12">
        {/* Mobile In-Flow Segmented Tab Bar (keeps sticky chrome <= 56px total) */}
        <nav
          className="sm:hidden grid grid-cols-3 gap-1 p-1 bg-[#EAEAE4] rounded-xl mb-5"
          aria-label="Sections"
        >
          <button
            type="button"
            onClick={() => setActiveTab('spinner')}
            className={mobileTabClass('spinner')}
          >
            Spinner
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('pool')}
            className={mobileTabClass('pool')}
          >
            Pool ({remainingPool.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('history')}
            className={mobileTabClass('history')}
          >
            Picks ({session.history.length})
          </button>
        </nav>

        {activeTab === 'spinner' && (
          <SpinnerStage
            round={session.round}
            phase={session.phase}
            remainingPool={remainingPool}
            spinPoses={spinPoses}
            wheelWinnerId={session.wheelWinnerId}
            history={session.history}
            soundEnabled={session.soundEnabled}
            onToggleSound={handleToggleSound}
            onSpin={handleSpin}
            onSpinAnimationDone={handleSpinAnimationDone}
            onPickPose={handlePickPose}
            onOpenFullscreen={(poses, index, allowPick) =>
              setFullscreenState({ poses, index, allowPick })
            }
            onOpenPool={() => setActiveTab('pool')}
            onResetGame={handleRequestReset}
          />
        )}

        {activeTab === 'pool' && (
          <PoolManager
            defaultPoses={DEFAULT_POSES}
            customPoses={customPoses}
            disabledDefaultIds={disabledDefaultIds}
            usedPoseIds={session.usedPoseIds}
            onAddCustomPoses={handleAddCustomPoses}
            onDeleteCustomPose={handleDeleteCustomPose}
            onToggleDefaultPose={handleToggleDefaultPose}
            onRestoreDefaults={handleRestoreDefaults}
            onOpenFullscreen={(poses, index) =>
              setFullscreenState({ poses, index, allowPick: false })
            }
          />
        )}

        {activeTab === 'history' && (
          <HistoryView
            history={session.history}
            currentRound={session.round}
            isComplete={session.phase === 'COMPLETE'}
            onOpenFullscreen={(poses, index) =>
              setFullscreenState({ poses, index, allowPick: false })
            }
            onGoToSpinner={() => setActiveTab('spinner')}
          />
        )}
      </main>

      {/* Full-Screen Swipe Lightbox */}
      {fullscreenState && (
        <FullscreenViewer
          poses={fullscreenState.poses}
          initialIndex={fullscreenState.index}
          roundNumber={fullscreenState.allowPick ? session.round : undefined}
          onClose={() => setFullscreenState(null)}
          onPick={fullscreenState.allowPick ? handlePickPose : undefined}
        />
      )}

      {/* Reset Game Confirmation Modal */}
      {showResetConfirm && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="reset-dialog-title"
        >
          <div className="w-full max-w-sm bg-white rounded-3xl border border-[#E2E2DC] p-6 shadow-xl space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 id="reset-dialog-title" className="font-display text-lg font-bold text-[#121316]">
                  Reset game session?
                </h2>
                <p className="text-sm text-[#62656E] mt-1">
                  This clears all {session.history.length} picked poses, returns every image to the
                  pool, and restarts at Round 1 of {TOTAL_ROUNDS}.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowResetConfirm(false)}
                aria-label="Cancel reset"
                className="min-h-[40px] min-w-[40px] rounded-full hover:bg-[#ECECE8] flex items-center justify-center shrink-0 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => setShowResetConfirm(false)}
                className="flex-1 min-h-[44px] px-4 py-2 rounded-xl bg-[#F7F7F5] border border-[#DCDCD4] text-sm font-semibold text-[#121316] hover:bg-[#ECECE8] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={performResetGame}
                className="flex-1 min-h-[44px] px-4 py-2 rounded-xl bg-[#E5392B] hover:bg-[#CC2E21] text-sm font-semibold text-white cursor-pointer"
              >
                Reset Session
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Non-blocking Confirmation Toast */}
      {toastMessage && (
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 pointer-events-none px-4 w-full max-w-sm flex justify-center safe-bottom">
          <div className="bg-[#121316] text-white text-xs sm:text-sm font-medium px-4 py-2.5 rounded-xl shadow-lg inline-flex items-center gap-2">
            <Check className="w-4 h-4 text-[#108A4F] shrink-0" aria-hidden="true" />
            <span className="truncate">{toastMessage}</span>
          </div>
        </div>
      )}
    </div>
  );
}
