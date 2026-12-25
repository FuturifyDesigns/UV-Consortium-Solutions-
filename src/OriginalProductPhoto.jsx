import React from 'react';

// Studio photography is restored from the matching supplied source image.
// The optional original view crops the presentation without rewriting source pixels.
export default function OriginalProductPhoto({ photo, name, className = '', original = false }) {
  if (!original && photo.restoredSrc) return <img className={`restored-product-photo ${className}`} src={photo.restoredSrc} alt={`${name} — studio restoration of the supplied product photo`} loading="lazy" width="1254" height="1254" />;
  return <svg className={`original-product-photo ${className}`} viewBox={photo.crop.join(' ')} preserveAspectRatio="xMidYMid meet" role="img" aria-label={`${name} — original supplied catalogue image`} style={{background:photo.background}}>
    <title>{name} — original supplied catalogue image</title>
    <image href={photo.src} x="0" y="0" width={photo.width} height={photo.height} />
  </svg>;
}
