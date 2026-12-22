"use client";
import { useState } from "react";
import Image from "next/image";
import { cn } from "cn";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faImage } from "@fortawesome/free-solid-svg-icons";
import { isDisplayableImageURL } from "@/app/_lib/sanitize";

type Props = {
  src: string;
  alt: string;
  className?: string;
};

// カバー画像 (読み込みに失敗したときや URL が不正なときは代わりの表示)
// 親要素に relative と大きさ (aspect-video など) を指定して使う
const CoverImage: React.FC<Props> = ({ src, alt, className }) => {
  // 読み込みに失敗した URL を覚えておく (URL が変われば再挑戦する)
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const canShow = isDisplayableImageURL(src) && failedSrc !== src;

  if (!canShow) {
    return (
      <div
        className={cn(
          "absolute inset-0 flex flex-col items-center justify-center gap-1",
          "bg-slate-100 text-xs text-slate-400",
          className,
        )}
      >
        <FontAwesomeIcon icon={faImage} className="text-2xl" />
        <span>No Image</span>
      </div>
    );
  }

  return (
    <Image
      src={src}
      alt={alt}
      fill
      unoptimized
      sizes="100vw"
      className={cn("object-cover", className)}
      onError={() => setFailedSrc(src)}
    />
  );
};

export default CoverImage;
