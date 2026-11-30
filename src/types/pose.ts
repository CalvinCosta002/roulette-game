export type PoseCategory = 'Standing' | 'Seated' | 'Action' | 'Portrait' | 'Custom';

export interface PoseItem {
  id: string;
  title: string;
  cue: string;
  category: PoseCategory;
  src: string;
  isCustom?: boolean;
}

export interface RoundPick {
  round: number;
  poseId: string;
  poseTitle: string;
  poseSrc: string;
  poseCue: string;
  pickedAt: number;
}

export type GamePhase = 'IDLE' | 'SPINNING' | 'RESULTS' | 'COMPLETE';

export type AppTab = 'spinner' | 'pool' | 'history';

export interface SessionState {
  round: number; // 1..8
  usedPoseIds: string[];
  currentSpinIds: string[];
  wheelWinnerId: string | null;
  phase: GamePhase;
  history: RoundPick[];
  soundEnabled: boolean;
}

export const TOTAL_ROUNDS = 8;
export const SPIN_PICK_COUNT = 8;
