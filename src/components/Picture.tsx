import Image from "next/image";
import type { Media } from "@/content/projects";

export function Picture({ media, sizes, priority }: { media: Media; sizes: string; priority?: boolean }) {
  if (media.video)
    return <video aria-label={media.alt} controls muted playsInline preload="metadata" src={`${media.src}#t=0.1`} />;
  return <Image alt={media.alt} src={media.src} width={media.w} height={media.h} sizes={sizes} priority={priority} />;
}
