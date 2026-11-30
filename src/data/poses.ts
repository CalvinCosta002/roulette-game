import type { PoseItem } from '../types/pose';

/**
 * Default Pose Reference Pool (24 poses).
 *
 * HOW TO ADD OR REMOVE POSES:
 * 1. Drop your image files (JPG, PNG, WebP, or SVG) into `/public/poses/`.
 * 2. Add or remove an entry in `DEFAULT_POSES` below.
 *    Example:
 *    {
 *      id: 'team-huddle',
 *      title: 'Team Huddle',
 *      cue: 'Lean in toward the center lens',
 *      category: 'Action',
 *      src: '/poses/team-huddle.jpg',
 *    }
 *
 * Note: At least 15 active poses are recommended for a full 8-round game
 * with zero repeats (Round 8 still needs 8 remaining poses to choose from).
 */
export const DEFAULT_POSES: PoseItem[] = [
  {
    id: 'over-shoulder',
    title: 'Over-the-Shoulder Glance',
    cue: 'Turn shoulders away and look back cleanly at lens',
    category: 'Portrait',
    src: '/src/assets/images/pose_over_shoulder_1796061118595.jpg',
  },
  {
    id: 'power-stance',
    title: 'Pockets & 45° Angle',
    cue: 'Feet shoulder-width, hands in pockets, soft smile',
    category: 'Standing',
    src: '/src/assets/images/pose_power_stance_1796061119273.jpg',
  },
  {
    id: 'seated-lean',
    title: 'Stool Forward Lean',
    cue: 'Forearms on knees, slight lean toward camera',
    category: 'Seated',
    src: '/src/assets/images/pose_seated_lean_1796061119451.jpg',
  },
  {
    id: 'jacket-sling',
    title: 'Jacket Over Shoulder',
    cue: 'Hook blazer with one hand, weight on back hip',
    category: 'Standing',
    src: '/src/assets/images/pose_jacket_sling_1796061120743.jpg',
  },
  {
    id: 'chin-rest',
    title: 'Sideways Chair Chin Rest',
    cue: 'Sit angled on chair, chin resting lightly on hand',
    category: 'Seated',
    src: '/src/assets/images/pose_chin_rest_1796061120924.jpg',
  },
  {
    id: 'mid-stride',
    title: 'Mid-Stride Walk',
    cue: 'Natural step across frame with candid laugh',
    category: 'Action',
    src: '/src/assets/images/pose_mid_stride_1796061120915.jpg',
  },
  {
    id: 'arms-crossed-lean',
    title: 'Crossed Arms & Ankles',
    cue: 'Loose folded arms, front foot crossed casually',
    category: 'Standing',
    src: '/poses/arms-crossed-lean.svg',
  },
  {
    id: 'celebration-jump',
    title: 'Mid-Air Victory Jump',
    cue: 'Both arms up in a V, knees tucked mid-air',
    category: 'Action',
    src: '/poses/celebration-jump.svg',
  },
  {
    id: 'sitting-cross-legged',
    title: 'Floor Cross-Legged',
    cue: 'Sit upright cross-legged, wrists relaxed on knees',
    category: 'Seated',
    src: '/poses/sitting-cross-legged.svg',
  },
  {
    id: 'wall-lean-casual',
    title: 'Casual Wall Lean',
    cue: 'One shoulder against backdrop, heel propped up',
    category: 'Standing',
    src: '/poses/wall-lean-casual.svg',
  },
  {
    id: 'hands-on-hips',
    title: 'Editorial Hands on Hips',
    cue: 'Elbows wide, chin level, grounded stance',
    category: 'Standing',
    src: '/poses/hands-on-hips.svg',
  },
  {
    id: 'crouch-low-angle',
    title: 'Low-Angle Studio Crouch',
    cue: 'Drop low, forearms braced across knees, look up',
    category: 'Action',
    src: '/poses/crouch-low-angle.svg',
  },
  {
    id: 'laughing-candid',
    title: 'Candid Mid-Laugh',
    cue: 'Tilt head slightly back, one hand near collar',
    category: 'Portrait',
    src: '/poses/laughing-candid.svg',
  },
  {
    id: 'sunglasses-adjust',
    title: 'Adjusting Frames',
    cue: 'Pinch temple of glasses with one hand, look past lens',
    category: 'Portrait',
    src: '/poses/sunglasses-adjust.svg',
  },
  {
    id: 'back-turn-glimpse',
    title: 'Back-Turn Profile',
    cue: 'Face away from camera, glance over left shoulder',
    category: 'Standing',
    src: '/poses/back-turn-glimpse.svg',
  },
  {
    id: 'coffee-cup-hold',
    title: 'Two-Hand Mug Hold',
    cue: 'Hold studio mug chest-high, relaxed shoulders',
    category: 'Portrait',
    src: '/poses/coffee-cup-hold.svg',
  },
  {
    id: 'finger-frame-shot',
    title: 'Director Finger Frame',
    cue: 'Frame your eye or smile with L-shaped fingers',
    category: 'Action',
    src: '/poses/finger-frame-shot.svg',
  },
  {
    id: 'high-five-reach',
    title: 'High-Five Reach',
    cue: 'Step forward and reach high toward the lens',
    category: 'Action',
    src: '/poses/high-five-reach.svg',
  },
  {
    id: 'kneeling-editorial',
    title: 'One-Knee Editorial',
    cue: 'One knee down, drape forearm over raised knee',
    category: 'Seated',
    src: '/poses/kneeling-editorial.svg',
  },
  {
    id: 'head-tilt-close',
    title: 'Close-Up Head Tilt',
    cue: 'Lead with front shoulder, tilt head 10 degrees',
    category: 'Portrait',
    src: '/poses/head-tilt-close.svg',
  },
  {
    id: 'double-peace-playful',
    title: 'Double Peace Cheek Frame',
    cue: 'Playful double peace signs framing smile',
    category: 'Action',
    src: '/poses/double-peace-playful.svg',
  },
  {
    id: 'step-up-ledge',
    title: 'Apple-Box Step Up',
    cue: 'Plant one foot up on a box, lean forearm on thigh',
    category: 'Standing',
    src: '/poses/step-up-ledge.svg',
  },
  {
    id: 'arms-wide-open',
    title: 'Wide Open Welcome',
    cue: 'Spread arms wide, big open expression',
    category: 'Action',
    src: '/poses/arms-wide-open.svg',
  },
  {
    id: 'side-profile-shadow',
    title: 'Crisp Side Profile',
    cue: 'Turn 90° to camera, strong chin line and posture',
    category: 'Portrait',
    src: '/poses/side-profile-shadow.svg',
  },
];
