"use client";

import { useRef, useState } from "react";
import { Play } from "lucide-react";
import { cn } from "@/lib/utils";

interface VideoPanelProps {
  src: string;
  poster: string;
  label: string;
  className?: string;
}

/**
 * Poster with a play button; loads and plays the video on click so the page
 * doesn't download video up front. Video files are served from /public, which
 * the existing CSP already allows.
 */
export function VideoPanel({ src, poster, label, className }: VideoPanelProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [started, setStarted] = useState(false);

  const play = () => {
    setStarted(true);
    // Wait a tick for the <video> to receive controls before playing.
    requestAnimationFrame(() => void videoRef.current?.play().catch(() => {}));
  };

  return (
    <div
      className={cn(
        "relative aspect-video overflow-hidden rounded-lg bg-black lg:aspect-[4/5]",
        className,
      )}
    >
      <video
        ref={videoRef}
        src={started ? src : undefined}
        poster={poster}
        controls={started}
        playsInline
        preload="none"
        aria-label={label}
        className="size-full object-cover"
      />
      {!started && (
        <button
          type="button"
          onClick={play}
          className="group absolute inset-0 flex items-center justify-center"
          aria-label={`Play video: ${label}`}
        >
          <span className="flex size-16 items-center justify-center rounded-lg bg-white/80 shadow-lg transition-transform group-hover:scale-105">
            <Play className="size-7 fill-current text-black" />
          </span>
        </button>
      )}
    </div>
  );
}
