import type { PoseItem } from '../types/pose';

/**
 * Default Pose Reference Pool (9 user-provided group pose photos).
 *
 * HOW TO ADD OR REMOVE POSES:
 * 1. Drop your image files (JPG, PNG, WebP) into `/public/poses/`.
 * 2. Add or remove an entry in `DEFAULT_POSES` below.
 */
export const DEFAULT_POSES: PoseItem[] = [
  {
    id: 'retro-pyramid-bookends',
    title: 'Retro Pyramid Bookends',
    cue: 'Two leaning wide on hips, center back-to-back, front pair on elbows',
    category: 'Action',
    src: '/assets/aistudio/fcda3267c458b5bf2e9fddd47b50f858_8739bb9e.jpg',
  },
  {
    id: 'high-kick-seated-lineup',
    title: 'High-Kick & Seated Lineup',
    cue: 'Seated row anchored by a standing high kick left and formal stance right',
    category: 'Seated',
    src: '/assets/aistudio/22f28b563bb75f975d583a248f6da255_0f977e6b.jpg',
  },
  {
    id: 'single-file-diagonal',
    title: 'Single-File Diagonal Lineup',
    cue: 'Stand single file and lean out slightly so every face peeks into frame',
    category: 'Standing',
    src: '/assets/aistudio/02dd4323dd615c995242940dd991dcc0_6bea8639.jpg',
  },
  {
    id: 'arm-wrestle-chaos',
    title: 'Foreground Arm-Wrestle Chaos',
    cue: 'Two locked in intense foreground grip while back group reacts dramatically',
    category: 'Action',
    src: '/assets/aistudio/cb36e754c9cead101e16ca7d3e80a37c_ba2660c0.jpg',
  },
  {
    id: 'deadpan-studio-portrait',
    title: 'Deadpan Studio Portrait',
    cue: 'Tightly stacked group with straight faces and hands on shoulders and hips',
    category: 'Portrait',
    src: '/assets/aistudio/47ab4e10e0ed49a4fde5d075d5ad72e5_80e42603.jpg',
  },
  {
    id: 'barefoot-suit-tree-pose',
    title: 'Barefoot Suit Tree-Pose',
    cue: 'Shoes lined up in front, balance on one leg with one hand behind head',
    category: 'Standing',
    src: '/assets/aistudio/52e5d40687879e765383e2c14fd732c3_6af5c38c.jpg',
  },
  {
    id: 'over-shoulder-train',
    title: 'Over-Shoulder Train & Kneel',
    cue: 'Back row hands on shoulders, front row kneeling, all heads turned to lens',
    category: 'Standing',
    src: '/assets/aistudio/12683727cb1be9ced9796bb1dde547f8_4f15f718.jpg',
  },
  {
    id: 'bw-wide-angle-shades',
    title: 'B&W Wide-Angle Shades',
    cue: 'One person close to lens adjusting glasses, staggered heights behind',
    category: 'Portrait',
    src: '/assets/aistudio/9dc49e2ef227153adce63841c73b8707_1d8fc45a.jpg',
  },
  {
    id: 'triple-shoulder-stack',
    title: 'Triple Shoulder-Sit Stack',
    cue: 'Bottom row kneeling holding ankles, top row on shoulders cupping chins',
    category: 'Action',
    src: '/assets/aistudio/bd314360a011336e931c1f64673f8939_7d67cfa9.jpg',
  },
];
