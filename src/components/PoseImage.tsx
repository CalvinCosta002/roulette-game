import { useState } from 'react';
import { Camera } from 'lucide-react';

interface PoseImageProps {
  src: string;
  alt: string;
  className?: string;
  priority?: boolean;
  draggable?: boolean;
}

export function PoseImage({
  src,
  alt,
  className = 'w-full h-full object-cover',
  priority = false,
  draggable = false,
}: PoseImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        className="w-full h-full flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#EAEAE4] to-[#DCDCD4] text-[#555860] p-4 text-center"
        role="img"
        aria-label={alt}
      >
        <Camera className="w-7 h-7 stroke-[1.5] text-[#7A7D85]" aria-hidden="true" />
        <span className="text-xs font-medium leading-snug line-clamp-2 max-w-[16ch]">{alt}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      decoding="async"
      loading={priority ? 'eager' : 'lazy'}
      draggable={draggable}
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
