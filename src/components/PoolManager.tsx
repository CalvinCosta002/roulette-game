import { useRef, useState } from 'react';
import { ImagePlus, Link as LinkIcon, RotateCcw, Trash2, Upload } from 'lucide-react';
import type { PoseItem } from '../types/pose';
import { optimizeUploadedImage } from '../utils/imageOptimizer';
import { PoseImage } from './PoseImage';

interface PoolManagerProps {
  defaultPoses: PoseItem[];
  customPoses: PoseItem[];
  disabledDefaultIds: string[];
  usedPoseIds: string[];
  onAddCustomPoses: (poses: PoseItem[]) => void;
  onDeleteCustomPose: (id: string) => void;
  onToggleDefaultPose: (id: string) => void;
  onRestoreDefaults: () => void;
  onOpenFullscreen: (poses: PoseItem[], index: number) => void;
}

export function PoolManager({
  defaultPoses,
  customPoses,
  disabledDefaultIds,
  usedPoseIds,
  onAddCustomPoses,
  onDeleteCustomPose,
  onToggleDefaultPose,
  onRestoreDefaults,
  onOpenFullscreen,
}: PoolManagerProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const [urlInput, setUrlInput] = useState('');
  const [titleInput, setTitleInput] = useState('');
  const [cueInput, setCueInput] = useState('');

  const activeDefaults = defaultPoses.filter((p) => !disabledDefaultIds.includes(p.id));
  const totalActiveCount = activeDefaults.length + customPoses.length;
  const allVisibleActivePoses = [...customPoses, ...activeDefaults];

  const handleFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setIsUploading(true);
    setUploadError(null);

    try {
      const imageFiles = Array.from(files).filter((f) => f.type.startsWith('image/'));
      if (imageFiles.length === 0) {
        setUploadError('Please choose JPG, PNG, WebP, or SVG image files.');
        setIsUploading(false);
        return;
      }

      const added: PoseItem[] = [];
      for (const file of imageFiles) {
        const optimizedDataUrl = await optimizeUploadedImage(file, 1080, 0.82);
        const cleanName = file.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ').trim();
        added.push({
          id: `custom-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          title: cleanName ? cleanName.slice(0, 42) : 'Custom Studio Pose',
          cue: 'Uploaded media-day reference',
          category: 'Custom',
          src: optimizedDataUrl,
          isCustom: true,
        });
      }
      onAddCustomPoses(added);
    } catch {
      setUploadError('One or more images could not be processed. Try JPG or PNG.');
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleAddUrl = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedUrl = urlInput.trim();
    if (!trimmedUrl) return;

    try {
      const parsed = new URL(trimmedUrl, window.location.origin);
      if (!['http:', 'https:', 'data:'].includes(parsed.protocol)) {
        setUploadError('URL must start with https:// or http://');
        return;
      }
    } catch {
      setUploadError('Please enter a valid image URL.');
      return;
    }

    setUploadError(null);
    onAddCustomPoses([
      {
        id: `custom-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        title: titleInput.trim() || 'Team Pose Reference',
        cue: cueInput.trim() || 'Custom studio pose',
        category: 'Custom',
        src: trimmedUrl,
        isCustom: true,
      },
    ]);

    setUrlInput('');
    setTitleInput('');
    setCueInput('');
  };

  return (
    <div className="space-y-8">
      {/* Header Summary */}
      <section className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#E2E2DC] pb-4">
        <div className="space-y-1">
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#121316]">
            Manage Pose Pool
          </h1>
          <p className="text-sm text-[#62656E]">
            <span className="font-mono-num font-semibold text-[#121316]">{totalActiveCount}</span>{' '}
            active poses · Upload more photos anytime or toggle which poses stay in the wheel.
          </p>
        </div>

        {disabledDefaultIds.length > 0 && (
          <button
            type="button"
            onClick={onRestoreDefaults}
            className="inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2 rounded-xl bg-white border border-[#DCDCD4] hover:bg-[#ECECE8] text-sm font-semibold text-[#121316] cursor-pointer whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
            <span>Restore {disabledDefaultIds.length} Hidden Defaults</span>
          </button>
        )}
      </section>

      {/* Add Images Section */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Upload from Phone / Computer */}
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragging(false);
            handleFiles(e.dataTransfer.files);
          }}
          className={`lg:col-span-6 bg-white rounded-2xl border-2 border-dashed p-6 flex flex-col items-center justify-center text-center gap-3 transition-colors ${
            isDragging ? 'border-[#E5392B] bg-[#FFF4F2]' : 'border-[#D4D4CC]'
          }`}
        >
          <div className="w-12 h-12 rounded-2xl bg-[#F7F7F5] border border-[#E2E2DC] flex items-center justify-center text-[#121316]">
            <Upload className="w-5 h-5" aria-hidden="true" />
          </div>
          <div className="space-y-1">
            <h2 className="font-display text-base font-bold text-[#121316]">
              Upload photos from phone or desktop
            </h2>
            <p className="text-xs text-[#62656E] max-w-sm">
              Images are automatically resized and compressed for instant mobile loading.
            </p>
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            multiple
            className="hidden"
            onChange={(e) => handleFiles(e.target.files)}
          />
          <button
            type="button"
            disabled={isUploading}
            onClick={() => fileInputRef.current?.click()}
            className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#121316] hover:bg-[#2A2C32] text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer disabled:opacity-60"
          >
            <ImagePlus className="w-4 h-4" aria-hidden="true" />
            <span>{isUploading ? 'Optimizing…' : 'Choose Photos'}</span>
          </button>
        </div>

        {/* Add by Image URL */}
        <form
          onSubmit={handleAddUrl}
          className="lg:col-span-6 bg-white rounded-2xl border border-[#E2E2DC] p-6 space-y-3"
        >
          <div className="flex items-center gap-2">
            <LinkIcon className="w-4 h-4 text-[#62656E]" aria-hidden="true" />
            <h2 className="font-display text-base font-bold text-[#121316]">Add pose by URL</h2>
          </div>

          <div className="space-y-2.5">
            <input
              type="url"
              required
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              placeholder="https://example.com/pose-photo.jpg"
              aria-label="Image URL"
              className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-[#F7F7F5] border border-[#DCDCD4] text-sm text-[#121316] placeholder:text-[#8B8E96] focus:outline-2 focus:outline-[#E5392B]"
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <input
                type="text"
                value={titleInput}
                onChange={(e) => setTitleInput(e.target.value)}
                placeholder="Pose title (e.g. Side Lean)"
                aria-label="Pose title"
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-[#F7F7F5] border border-[#DCDCD4] text-sm text-[#121316] placeholder:text-[#8B8E96] focus:outline-2 focus:outline-[#E5392B]"
              />
              <input
                type="text"
                value={cueInput}
                onChange={(e) => setCueInput(e.target.value)}
                placeholder="Short cue (optional)"
                aria-label="Pose cue"
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-[#F7F7F5] border border-[#DCDCD4] text-sm text-[#121316] placeholder:text-[#8B8E96] focus:outline-2 focus:outline-[#E5392B]"
              />
            </div>
          </div>

          <button
            type="submit"
            className="min-h-[44px] px-5 py-2 rounded-xl bg-[#E5392B] hover:bg-[#CC2E21] text-white text-sm font-semibold cursor-pointer transition-colors"
          >
            Add to Pool
          </button>
        </form>
      </section>

      {uploadError && (
        <p className="text-sm font-medium text-[#8C1D13] bg-[#FFF4F2] border border-[#F5C2BC] px-4 py-3 rounded-xl">
          {uploadError}
        </p>
      )}

      {/* Custom Uploaded Poses */}
      {customPoses.length > 0 && (
        <section className="space-y-3">
          <h2 className="font-display text-lg font-bold text-[#121316]">
            Team Uploads ({customPoses.length})
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3">
            {customPoses.map((pose) => {
              const isUsed = usedPoseIds.includes(pose.id);
              const idxInActive = allVisibleActivePoses.findIndex((p) => p.id === pose.id);
              return (
                <article
                  key={pose.id}
                  className="bg-white rounded-2xl border border-[#E2E2DC] overflow-hidden flex flex-col"
                >
                  <button
                    type="button"
                    onClick={() =>
                      onOpenFullscreen(allVisibleActivePoses, Math.max(0, idxInActive))
                    }
                    className="relative aspect-[3/4] bg-[#EAEAE4] overflow-hidden cursor-pointer"
                  >
                    <PoseImage src={pose.src} alt={pose.title} />
                    {isUsed && (
                      <span className="absolute top-2 left-2 px-2 py-0.5 rounded bg-[#108A4F] text-white text-[11px] font-semibold">
                        Used
                      </span>
                    )}
                  </button>
                  <div className="p-2.5 flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[#121316] truncate">
                      {pose.title}
                    </span>
                    <button
                      type="button"
                      onClick={() => onDeleteCustomPose(pose.id)}
                      aria-label={`Delete ${pose.title}`}
                      className="min-h-[36px] min-w-[36px] rounded-lg text-[#8C1D13] hover:bg-[#FFF4F2] flex items-center justify-center shrink-0 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* Default Pool Grid */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="font-display text-lg font-bold text-[#121316]">
            Default Studio Deck ({activeDefaults.length} of {defaultPoses.length} active)
          </h2>
          <span className="text-xs text-[#62656E]">
            Developers can also add files in <code className="font-mono">public/poses/</code>
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3">
          {defaultPoses.map((pose) => {
            const isDisabled = disabledDefaultIds.includes(pose.id);
            const isUsed = usedPoseIds.includes(pose.id);
            const idxInActive = allVisibleActivePoses.findIndex((p) => p.id === pose.id);

            return (
              <article
                key={pose.id}
                className={`bg-white rounded-2xl border overflow-hidden flex flex-col transition-opacity ${
                  isDisabled ? 'border-[#E2E2DC] opacity-55' : 'border-[#E2E2DC]'
                }`}
              >
                <button
                  type="button"
                  disabled={isDisabled}
                  onClick={() =>
                    !isDisabled &&
                    onOpenFullscreen(allVisibleActivePoses, Math.max(0, idxInActive))
                  }
                  className="relative aspect-[3/4] bg-[#EAEAE4] overflow-hidden cursor-pointer disabled:cursor-default"
                >
                  <PoseImage src={pose.src} alt={pose.title} />
                  {isUsed && !isDisabled && (
                    <span className="absolute top-2 left-2 px-2 py-0.5 rounded bg-[#108A4F] text-white text-[11px] font-semibold">
                      Used
                    </span>
                  )}
                </button>
                <div className="p-2.5 space-y-2">
                  <p className="text-xs font-semibold text-[#121316] truncate">{pose.title}</p>
                  <button
                    type="button"
                    onClick={() => onToggleDefaultPose(pose.id)}
                    className={`w-full min-h-[36px] rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                      isDisabled
                        ? 'bg-[#ECECE8] text-[#121316] hover:bg-[#DCDCD4]'
                        : 'bg-[#F7F7F5] text-[#52555E] hover:bg-[#FFF4F2] hover:text-[#8C1D13]'
                    }`}
                  >
                    {isDisabled ? 'Restore' : 'Remove'}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
