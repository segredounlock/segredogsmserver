import * as React from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/shared/components/ui/avatar";
import { cn } from "@/shared/lib/utils";

interface ProfileAvatarProps {
  src?: string | null;
  fallback: string;
  className?: string;
  fallbackClassName?: string;
}

/**
 * Avatar that supports image, GIF, and MP4 video sources.
 */
export const ProfileAvatar = ({ src, fallback, className, fallbackClassName }: ProfileAvatarProps) => {
  const mediaSrc = typeof src === "string" && src.trim().length > 0 ? src : null;
  const mediaPath = mediaSrc?.split("?")[0].toLowerCase() ?? "";
  const isVideo = /\.(mp4|webm|ogg|mov|m4v)$/i.test(mediaPath);
  const [videoReady, setVideoReady] = React.useState(false);
  const [mediaError, setMediaError] = React.useState(false);

  React.useEffect(() => {
    setVideoReady(false);
    setMediaError(false);
  }, [mediaSrc]);

  return (
    <Avatar className={cn("relative overflow-hidden", className)}>
      {isVideo && mediaSrc && !mediaError ? (
        <video
          key={mediaSrc}
          src={mediaSrc}
          autoPlay
          loop
          muted
          playsInline
          preload="metadata"
          onLoadedData={() => setVideoReady(true)}
          onCanPlay={() => setVideoReady(true)}
          onError={() => setMediaError(true)}
          className={cn(
            "absolute inset-0 z-10 aspect-square h-full w-full object-cover transition-opacity",
            videoReady ? "opacity-100" : "opacity-0"
          )}
        />
      ) : mediaSrc && !mediaError ? (
        <AvatarImage src={mediaSrc} alt={fallback} onError={() => setMediaError(true)} />
      ) : null}
      {(!isVideo || !mediaSrc || mediaError || !videoReady) && (
        <AvatarFallback className={fallbackClassName}>{fallback}</AvatarFallback>
      )}
    </Avatar>
  );
};
