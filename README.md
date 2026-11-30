# Pose Roulette — Media Day Shoot Spinner

A mobile-first 8-round pose roulette web app for team media day shoots. Each spin draws 8 random pose reference images with zero repeats within a spin and zero repeats for picked poses across all 8 rounds.

## Features

- **8-Round Pose Roulette**: Picks 8 unique poses from the active pool in under 2 seconds with a slot-reveal animation and optional synthesized sound effects.
- **Zero-Repeat Pool Logic**: Picking a pose locks it for the round and removes it from future spins. The 7 unpicked poses stay in the pool.
- **Full-Screen Swipe Viewer**: Tap any pose to inspect it full screen, swipe left/right (or use arrow buttons/keys) to browse all 8 results, and pick directly from full screen.
- **Fast Image Loading**: Pool images are preloaded in the background and during the spin animation with a non-blocking timeout budget. Uploaded photos are automatically resized and compressed client-side.
- **Refresh-Safe Session**: Current round, used poses, active spin, and round picks persist automatically in `localStorage`. Use **Reset Game** to start a new session.

## Running Locally

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
```

## How to Add or Remove Pose Images

You can manage pose images in two ways:

### Option 1: Directly in the app (no code needed)
1. Open the **Pool** tab in the app.
2. Tap **Choose Photos** (or drag and drop files) to upload JPG, PNG, WebP, or SVG images from your phone or laptop. They are automatically resized for fast loading.
3. Or paste an image URL under **Add pose by URL**.
4. Tap **Remove** on any default pose to exclude it from spins, or **Restore** to bring it back.

### Option 2: In the repository (`public/poses/` + `src/data/poses.ts`)
1. Drop your image files (optimized `.jpg`, `.webp`, `.png`, or `.svg`) into `public/poses/`.
2. Open `src/data/poses.ts` and add an entry to `DEFAULT_POSES`:

```ts
{
  id: 'team-huddle',
  title: 'Team Huddle',
  cue: 'Lean toward the center lens',
  category: 'Action',
  src: '/poses/team-huddle.jpg',
}
```

3. Keep at least **15 active poses** in the pool so Round 8 still has 8 unused poses to draw from.
