import React from 'react';

interface BlogCoverPictureProps {
  src: string;
  alt: string;
  className?: string;
  sizes?: string;
  eager?: boolean;
}

/**
 * Serves optimized <80KB WebP covers with 600w mobile & 1200w desktop srcset
 * and automatic JPG fallback, keeping fixed 1200x630 dimensions for zero CLS.
 */
export const BlogCoverPicture: React.FC<BlogCoverPictureProps> = ({
  src,
  alt,
  className = 'w-full h-full object-cover',
  sizes = '(max-width: 640px) 600px, 1200px',
  eager = false,
}) => {
  const isJpg = /\.(jpg|jpeg)$/i.test(src);

  if (!isJpg) {
    return (
      <img
        src={src}
        alt={alt}
        width={1200}
        height={630}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
        className={className}
      />
    );
  }

  const base = src.replace(/\.(jpg|jpeg)$/i, '');

  return (
    <picture className="block w-full h-full">
      <source
        type="image/webp"
        srcSet={`${base}-600.webp 600w, ${base}.webp 1200w`}
        sizes={sizes}
      />
      <img
        src={src}
        srcSet={`${base}-600.jpg 600w, ${src} 1200w`}
        sizes={sizes}
        alt={alt}
        width={1200}
        height={630}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
        fetchPriority={eager ? 'high' : undefined}
        className={className}
      />
    </picture>
  );
};
