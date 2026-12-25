import React, { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, X, Search, Layers, ArrowRight } from 'lucide-react';
import { products, enquiryUrl } from './catalogue.js';
import './catalogue.css';
import OriginalProductPhoto from './OriginalProductPhoto.jsx';

const categories = ['All products', 'Floor coatings', 'Stone finishes', 'Resins & primers', 'Pigments & colour'];

function ProductDialog({ product, onClose }) {
  const dialog = useRef(null);
  const [photoIndex, setPhotoIndex] = useState(0);
  const [showOriginal, setShowOriginal] = useState(false);
  useEffect(() => {
    const previous = document.activeElement;
    const overflow = document.body.style.overflow;
    dialog.current.showModal();
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = overflow; previous?.focus(); };
  }, []);
  return <dialog ref={dialog} className="product-dialog" onCancel={onClose} onClick={e => { if (e.target === dialog.current) onClose(); }} aria-labelledby="product-title">
    <div className="product-dialog-layout">
      <div className="product-dialog-photo"><OriginalProductPhoto photo={product.gallery[photoIndex]} name={product.name} original={showOriginal} /><div className="photo-comparison-tabs" role="group" aria-label="Product photo view"><button className={!showOriginal ? 'selected' : ''} onClick={() => setShowOriginal(false)} aria-pressed={!showOriginal}>Studio view</button><button className={showOriginal ? 'selected' : ''} onClick={() => setShowOriginal(true)} aria-pressed={showOriginal}>Original photo</button></div>{product.gallery.length > 1 && <div className="original-photo-tabs" role="group" aria-label="Product image selection">{product.gallery.map((photo, index) => <button key={photo.file} className={photoIndex === index ? 'selected' : ''} onClick={() => setPhotoIndex(index)} aria-label={`View product image ${index + 1}`} aria-pressed={photoIndex === index}>{index + 1}</button>)}</div>}</div>
      <div className="product-dialog-copy">
        <button autoFocus onClick={onClose} className="modal-close" aria-label="Close product details"><X size={18} /></button>
        <p className="eyebrow blue">{product.category}</p>
        <h2 id="product-title">{product.name}</h2>
        <p>{product.description}</p>
        <p className="detail-label">EXPLORE THE RANGE</p>
        <ul>{product.options.map(option => <li key={option}>{option}</li>)}</ul>
        <a className="button" href={enquiryUrl(product.prompt)} target="_blank" rel="noreferrer">Enquire about this product <ArrowUpRight size={18} /></a>
        <p className="catalogue-fineprint">Product photography restored from the supplied catalogue. View the original photo for label reference; confirm specifications and availability with us.</p>
      </div>
    </div>
  </dialog>;
}

export default function Catalogue() {
  const [category, setCategory] = useState(location.hash.includes('exterior') ? 'Stone finishes' : 'All products');
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState(() => products.find(product => product.id === new URLSearchParams(location.hash.split('?')[1] || '').get('product')) || null);
  useEffect(() => {
    const syncLocation = () => {
      const id = new URLSearchParams(location.hash.split('?')[1] || '').get('product');
      setSelected(products.find(product => product.id === id) || null);
      if (location.hash.includes('exterior')) setCategory('Stone finishes');
    };
    window.addEventListener('hashchange', syncLocation);
    return () => window.removeEventListener('hashchange', syncLocation);
  }, []);
  const filtered = products.filter(product => (category === 'All products' || product.category === category) && `${product.name} ${product.description} ${product.options.join(' ')}`.toLowerCase().includes(query.toLowerCase().trim()));
  return <>
    <section className="page-hero catalogue-hero">
      <img src="https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=1600&q=85" alt="Interior surface inspiration" />
      <div><p className="eyebrow hero-reveal">THE PRODUCT COLLECTION</p><h1 className="hero-reveal">Surfaces with<br /><em>substance.</em></h1><p className="hero-reveal">From the first layer to the finishing touch.</p></div>
      <span className="page-hero-caption">FLOOR COATINGS / RESINS / COLOUR</span>
    </section>
    <section className="section product-section">
      <div className="section-heading reveal"><div><p className="eyebrow blue">A MATERIAL DIFFERENCE</p><h2>Find your starting point.</h2></div><p className="narrow-copy">Floor coatings, natural stone finishes and the products that bring them together. Explore the range, then ask us about your project.</p></div>
      <div className="catalogue-tools"><div className="catalogue-tabs" role="group" aria-label="Product category">{categories.map(item => <button key={item} className={category === item ? 'selected' : ''} onClick={() => setCategory(item)}>{item}<span>{item === 'All products' ? products.length : products.filter(p => p.category === item).length}</span></button>)}</div><label className="catalogue-search"><Search size={16} /><input type="search" placeholder="Search the range" aria-label="Search products" value={query} onChange={e => setQuery(e.target.value)} /></label></div>
      <div className="catalogue-results" aria-live="polite">{filtered.length} {filtered.length === 1 ? 'product family' : 'product families'}</div>
      <div className="catalogue-grid">{filtered.map((product, i) => <article className="catalogue-card" key={product.id}>
        <button className="catalogue-image" onClick={() => setSelected(product)} aria-label={`View ${product.name}`}><OriginalProductPhoto photo={product.photo} name={product.name} /><span className="sample-arrow"><ArrowUpRight size={19} /></span></button>
        <div className="catalogue-card-copy"><p className="product-category">{product.category}</p><h3><button onClick={() => setSelected(product)}>{product.name}</button></h3><p>{product.subtitle}</p><a className="catalogue-enquire" href={enquiryUrl(product.prompt)} target="_blank" rel="noreferrer">Request a quotation <ArrowUpRight size={15} /></a></div>
      </article>)}</div>
      {!filtered.length && <div className="empty-catalogue"><h3>No matching products.</h3><p>Try a different name or explore the whole collection.</p><button className="button" onClick={() => { setQuery(''); setCategory('All products'); }}>View all products <ArrowRight size={17} /></button></div>}
      <div className="product-note"><Layers size={23} /><p><strong>A quote shaped around your space.</strong> Share your location, approximate area and a few photos. We will confirm product suitability, quantities, colours and pricing for your project. Product photos are restored from the supplied catalogue; original images are available in the product details.</p></div>
    </section>
    <section className="cta reveal"><img src="https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?auto=format&fit=crop&w=1600&q=85" alt="A considered interior for surface inspiration" loading="lazy" /><div><p className="eyebrow">NOT SURE WHERE TO BEGIN?</p><h2>A little guidance.<br />A world of possibilities.</h2><a className="button white" href="#/contact">Tell us about your space <ArrowUpRight size={18} /></a></div><span>LET'S FIND YOUR FINISH.</span></section>
    {selected && <ProductDialog key={selected.id} product={selected} onClose={() => setSelected(null)} />}
  </>;
}

export function FeaturedProducts() {
  return <section className="section featured-products">
    <div className="section-heading reveal"><div><p className="eyebrow blue">FROM THE PRODUCT COLLECTION</p><h2>The right materials.<br />A better starting point.</h2></div><a className="text-link" href="#/products">Explore all products <ArrowUpRight size={18} /></a></div>
    <div className="catalogue-grid">{products.slice(0, 3).map(product => <article className="catalogue-card reveal" key={product.id}>
      <a className="catalogue-image" href={`#/products?product=${product.id}`}><OriginalProductPhoto photo={product.photo} name={product.name} /><span className="sample-arrow"><ArrowUpRight size={18} /></span></a>
      <div className="catalogue-card-copy"><p className="product-category">{product.category}</p><h3><a href={`#/products?product=${product.id}`}>{product.name}</a></h3><p>{product.subtitle}</p><a className="catalogue-enquire" href={enquiryUrl(product.prompt)} target="_blank" rel="noreferrer">Enquire about this product <ArrowUpRight size={15} /></a></div>
    </article>)}</div>
  </section>;
}
