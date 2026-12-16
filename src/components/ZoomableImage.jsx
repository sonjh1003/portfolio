import { useState } from 'react';
import Lightbox from './Lightbox.jsx';
import { hideOnError } from '../lib/util.js';

// 클릭하면 확대 보기 창이 열리는 그림. 레이아웃은 기존 <img>와 같다.
export default function ZoomableImage({ src, alt, caption }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className="zoomable" aria-label={`${alt} 크게 보기`} onClick={() => setOpen(true)}>
        <img src={src} alt={alt} onError={hideOnError} />
        <span className="zoom-badge" aria-hidden="true">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
            <circle cx="11" cy="11" r="7" />
            <path d="M21 21l-4.35-4.35M11 8v6M8 11h6" />
          </svg>
        </span>
      </button>
      {open && <Lightbox src={src} alt={alt} caption={caption} onClose={() => setOpen(false)} />}
    </>
  );
}
