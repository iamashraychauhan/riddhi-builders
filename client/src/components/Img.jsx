import { useState } from 'react';
import BuildingArt from './BuildingArt.jsx';

const WIDTHS = [480, 800, 1200, 1600, 2200];

// Unsplash resizes on the fly, so ask for the width we need. Other URLs pass through untouched.
export function imageUrl(src, w = 1200, q = 72) {
  if (!src) return '';
  if (!src.includes('images.unsplash.com')) return src;
  const base = src.split('?')[0];
  return `${base}?auto=format&fit=crop&w=${w}&q=${q}`;
}

// Every photo on the site goes through this: lazy loading, srcset for phones,
// a soft fade-in, and the building drawing as a backup if the photo fails.
export default function Img({
  src,
  alt = '',
  className = '',
  sizes = '(max-width: 700px) 100vw, (max-width: 1100px) 50vw, 33vw',
  priority = false,
  width = 1200,
  fallback = { category: 'Residential', palette: 0 },
  ...rest
}) {
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(!src);

  if (failed) {
    return (
      <div className={`img img--fallback ${className}`}>
        <BuildingArt {...fallback} title={alt} twinkle={false} />
      </div>
    );
  }

  const isUnsplash = src.includes('images.unsplash.com');
  return (
    <div className={`img ${loaded ? 'img--loaded' : ''} ${className}`}>
      <img
        src={imageUrl(src, width)}
        srcSet={isUnsplash ? WIDTHS.map((w) => `${imageUrl(src, w)} ${w}w`).join(', ') : undefined}
        sizes={isUnsplash ? sizes : undefined}
        alt={alt}
        loading={priority ? 'eager' : 'lazy'}
        decoding="async"
        fetchpriority={priority ? 'high' : undefined}
        onLoad={() => setLoaded(true)}
        onError={() => setFailed(true)}
        {...rest}
      />
    </div>
  );
}
