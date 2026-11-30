import { useCallback, useEffect, useRef, useState } from 'react';
import { Check, ChevronLeft, ChevronRight, X } from 'lucide-react';
import type { PoseItem } from '../types/pose';
import { PoseImage } from './PoseImage';

interface FullscreenViewerProps {
  poses: PoseItem[];
  initialIndex: number;
  onClose: () => void;
  onPick?: (poseId: string) => void;
  roundNumber?: number;
}

export function FullscreenViewer({
  poses,
  initialIndex,
  onClose,
  onPick,
  roundNumber,
}: FullscreenViewerProps) {
  const [index, setIndex] = useState(() =>
    Math.min(Math.max(0, initialIndex), Math.max(0, poses.length - 1))
  );
  const [dragOffset, setDragOffset] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const touchStartRef = useRef<{ x: number; y: number; time: number } | null>(null);
  const horizontalLockRef = useRef<boolean | null>(null);

  const goPrev = useCallback(() => {
    setIndex((prev) => (prev > 0 ? prev - 1 : poses.length - 1));
  }, [poses.length]);

  const goNext = useCallback(() => {
    setIndex((prev) => (prev < poses.length - 1 ? prev + 1 : 0));
  }, [poses.length]);

  // Lock body scroll & wire keyboard navigation
  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowLeft') goPrev();
      else if (e.key === 'ArrowRight') goNext();
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [onClose, goPrev, goNext]);

  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length !== 1) return;
    const t = e.touches[0];
    touchStartRef.current = { x: t.clientX, y: t.clientY, time: Date.now() };
    horizontalLockRef.current = null;
    setIsDragging(true);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!touchStartRef.current || e.touches.length !== 1) return;
    const t = e.touches[0];
    const dx = t.clientX - touchStartRef.current.x;
    const dy = t.clientY - touchStartRef.current.y;

    if (horizontalLockRef.current === null && (Math.abs(dx) > 8 || Math.abs(dy) > 8)) {
      horizontalLockRef.current = Math.abs(dx) >= Math.abs(dy);
    }

    if (horizontalLockRef.current) {
      setDragOffset(dx);
    }
  };

  const handleTouchEnd = () => {
    if (!touchStartRef.current) return;
    const elapsed = Math.max(1, Date.now() - touchStartRef.current.time);
    const velocity = Math.abs(dragOffset) / elapsed;

    if (horizontalLockRef.current && (Math.abs(dragOffset) > 48 || (velocity > 0.35 && Math.abs(dragOffset) > 18))) {
      if (dragOffset < 0) goNext();
      else goPrev();
    }

    touchStartRef.current = null;
    horizontalLockRef.current = null;
    setIsDragging(false);
    setDragOffset(0);
  };

  // Mouse pointer drag support for desktop/tablet trackpads
  const handlePointerDown = (e: React.PointerEvent) => {
    if (e.pointerType === 'touch') return;
    touchStartRef.current = { x: e.clientX, y: e.clientY, time: Date.now() };
    horizontalLockRef.current = true;
    setIsDragging(true);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (e.pointerType === 'touch' || !touchStartRef.current) return;
    setDragOffset(e.clientX - touchStartRef.current.x);
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    if (e.pointerType === 'touch' || !touchStartRef.current) return;
    if (Math.abs(dragOffset) > 48) {
      if (dragOffset < 0) goNext();
      else goPrev();
    }
    touchStartRef.current = null;
    horizontalLockRef.current = null;
    setIsDragging(false);
    setDragOffset(0);
  };

  const currentPose = poses[index];
  if (!currentPose) return null;

  return (
    <div
      className="fixed inset-0 z-50 h-dvh w-screen bg-[#0D0E11] text-white flex flex-col select-none overflow-hidden"
      role="dialog"
      aria-modal="true"
      aria-label={`Full-screen pose preview: ${currentPose.title}`}
    >
      {/* Top Safe-Area Bar */}
      <div className="safe-top shrink-0">
        <div className="h-14 px-4 sm:px-6 flex items-center justify-between">
          <div className="font-mono-num text-sm font-medium text-white/85">
            {index + 1} of {poses.length}
            {roundNumber ? (
              <span className="text-white/50"> · Round {roundNumber}</span>
            ) : null}
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close full-screen view"
            className="min-h-[44px] min-w-[44px] rounded-full bg-white/12 hover:bg-white/22 active:scale-95 flex items-center justify-center transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Main Swipeable Stage */}
      <div
        className="flex-1 relative flex items-center justify-center px-3 sm:px-16 py-2 overflow-hidden touch-pan-y"
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
      >
        {poses.length > 1 && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              goPrev();
            }}
            aria-label="Previous pose"
            className="hidden sm:flex absolute left-4 z-20 min-h-[48px] min-w-[48px] rounded-full bg-white/12 hover:bg-white/24 active:scale-95 items-center justify-center transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-white"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
        )}

        <div
          className="w-full h-full max-w-xl flex items-center justify-center"
          style={{
            transform: `translate3d(${dragOffset}px, 0, 0)`,
            transition: isDragging ? 'none' : 'transform 220ms cubic-bezier(0.16, 1, 0.3, 1)',
          }}
        >
          <div className="relative w-full h-full max-h-[70dvh] rounded-2xl overflow-hidden bg-[#18191D] shadow-2xl flex items-center justify-center">
            <PoseImage
              key={currentPose.id}
              src={currentPose.src}
              alt={currentPose.title}
              priority
              className="w-full h-full object-contain"
            />
          </div>
        </div>

        {poses.length > 1 && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              goNext();
            }}
            aria-label="Next pose"
            className="hidden sm:flex absolute right-4 z-20 min-h-[48px] min-w-[48px] rounded-full bg-white/12 hover:bg-white/24 active:scale-95 items-center justify-center transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-white"
          >
            <ChevronRight className="w-6 h-6" />
          </button>
        )}
      </div>

      {/* Bottom Thumb-Zone Controls & Pose Caption */}
      <div className="safe-bottom shrink-0 bg-gradient-to-t from-black via-black/90 to-transparent px-4 sm:px-6 pt-3 pb-4">
        <div className="max-w-xl mx-auto flex flex-col gap-3">
          <div className="flex items-end justify-between gap-4">
            <div className="min-w-0">
              <h2 className="font-display text-lg sm:text-xl font-bold text-white truncate">
                {currentPose.title}
              </h2>
              <p className="text-sm text-white/75 line-clamp-1">{currentPose.cue}</p>
            </div>

            {/* Mobile prev/next tap buttons for accessibility alongside swipe */}
            {poses.length > 1 && (
              <div className="flex sm:hidden items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={goPrev}
                  aria-label="Previous pose"
                  className="min-h-[44px] min-w-[44px] rounded-xl bg-white/12 active:bg-white/25 flex items-center justify-center"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={goNext}
                  aria-label="Next pose"
                  className="min-h-[44px] min-w-[44px] rounded-xl bg-white/12 active:bg-white/25 flex items-center justify-center"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            )}
          </div>

          {/* Progress Dots */}
          {poses.length > 1 && (
            <div className="flex items-center justify-center gap-1.5 py-0.5" aria-hidden="true">
              {poses.map((p, idx) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setIndex(idx)}
                  tabIndex={-1}
                  className={`h-1.5 rounded-full transition-all cursor-pointer ${
                    idx === index ? 'w-6 bg-[#E5392B]' : 'w-1.5 bg-white/30 hover:bg-white/50'
                  }`}
                />
              ))}
            </div>
          )}

          {onPick && (
            <button
              type="button"
              onClick={() => onPick(currentPose.id)}
              className="w-full min-h-[48px] rounded-xl bg-[#E5392B] hover:bg-[#CC2E21] active:scale-[0.99] text-white font-semibold text-base flex items-center justify-center gap-2 shadow-lg transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              <Check className="w-5 h-5 stroke-[2.5]" aria-hidden="true" />
              <span>Pick This Pose</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
