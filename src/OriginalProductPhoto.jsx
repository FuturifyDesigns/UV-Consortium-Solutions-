import React from 'react';
import {safeImageUrl} from './cms/client.js';
import {sitePath} from './routing.js';

export default function OriginalProductPhoto({ photo, name, className = '' }) {
  return <img className={`restored-product-photo ${className}`} src={safeImageUrl(photo?.restoredSrc) || sitePath('images/terrace.png')} alt={photo?.alt || name} loading="lazy" width="1254" height="1254" />;
}
