import React from 'react';

export default function OriginalProductPhoto({ photo, name, className = '' }) {
  return <img className={`restored-product-photo ${className}`} src={photo?.restoredSrc || './images/terrace.png'} alt={photo?.alt || name} loading="lazy" width="1254" height="1254" />;
}
