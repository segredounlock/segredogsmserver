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
  const isVideo = src && /\.(mp4|webm)/i.test(src.split('?')[0]);

  return (
    <Avatar className={cn("relative overflow-hidden", className)}>
      {isVideo ? (
        <video
          src={src}
          autoPlay
          loop
          muted
          playsInline
          className="absolute inset-0 aspect-square h-full w-full object-cover z-10"
        />
      ) : src ? (
        <AvatarImage src={src} alt={fallback} />
      ) : null}
      {!isVideo && (
        <AvatarFallback className={fallbackClassName}>{fallback}</AvatarFallback>
      )}
    </Avatar>
  );
};
