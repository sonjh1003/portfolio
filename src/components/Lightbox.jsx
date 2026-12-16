import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

// 확대 배율: 1 = 화면에 꼭 맞는 크기, 최대 8배까지
const MIN_SCALE = 1;
const MAX_SCALE = 8;
const STEP = 1.5; // +/− 버튼 한 번에 바뀌는 배율

const clampScale = (s) => Math.min(MAX_SCALE, Math.max(MIN_SCALE, s));

/**
 * 그림 확대 보기 창.
 * - 휠 / +·− 버튼 / 두 손가락으로 확대, 확대한 상태에서는 드래그로 이동
 * - X 버튼, 바깥 어두운 영역 클릭, Esc 키로 닫기
 * - 열려 있는 동안 뒤 페이지 스크롤 잠금
 */
export default function Lightbox({ src, alt, caption, onClose }) {
  const dialogRef = useRef(null);
  const stageRef = useRef(null);
  const imgRef = useRef(null);
  const closeBtnRef = useRef(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  const [natural, setNatural] = useState(null); // 그림 원본 크기 { w, h }
  const [stage, setStage] = useState({ w: 0, h: 0 }); // 그림이 놓이는 영역 크기
  const [view, setView] = useState({ s: 1, x: 0, y: 0 }); // 배율과 이동량(px)
  const [smooth, setSmooth] = useState(false); // 버튼으로 확대할 때만 부드럽게
  const [dragging, setDragging] = useState(false);

  // 화면에 꼭 맞는(contain) 크기 계산
  const fit = natural && stage.w && stage.h ? Math.min(stage.w / natural.w, stage.h / natural.h) : 0;
  const imgW = natural ? natural.w * fit : 0;
  const imgH = natural ? natural.h * fit : 0;

  // 이벤트 핸들러가 항상 최신 값을 보도록 ref에도 담아 둔다
  const viewRef = useRef(view);
  const sizeRef = useRef(null);
  sizeRef.current = { w: imgW, h: imgH, sw: stage.w, sh: stage.h };

  // 배율을 범위 안으로, 이동량은 그림이 화면 밖으로 빠져나가지 않게 제한해서 적용
  const apply = (v, isSmooth = false) => {
    const { w, h, sw, sh } = sizeRef.current;
    const s = clampScale(v.s);
    const mx = Math.max(0, (w * s - sw) / 2);
    const my = Math.max(0, (h * s - sh) / 2);
    const next = { s, x: Math.min(mx, Math.max(-mx, v.x)), y: Math.min(my, Math.max(-my, v.y)) };
    viewRef.current = next;
    setSmooth(isSmooth);
    setView(next);
  };

  // (px, py) 지점(영역 중심 기준 좌표)을 고정한 채로 배율을 바꾼다
  const zoomAt = (target, px, py, isSmooth) => {
    const cur = viewRef.current;
    const s = clampScale(target);
    const k = s / cur.s;
    apply({ s, x: px - (px - cur.x) * k, y: py - (py - cur.y) * k }, isSmooth);
  };

  const pointFromCenter = (clientX, clientY) => {
    const r = stageRef.current.getBoundingClientRect();
    return { px: clientX - r.left - r.width / 2, py: clientY - r.top - r.height / 2 };
  };

  // 그림 원본 크기 알아내기 (캐시돼 이미 로드된 경우 포함)
  const onImgLoad = (e) => setNatural({ w: e.currentTarget.naturalWidth, h: e.currentTarget.naturalHeight });
  useLayoutEffect(() => {
    const im = imgRef.current;
    if (im && im.complete && im.naturalWidth) setNatural({ w: im.naturalWidth, h: im.naturalHeight });
  }, []);

  // 창 크기가 바뀌면 맞춤 크기를 다시 계산
  useLayoutEffect(() => {
    const el = stageRef.current;
    const update = () => setStage({ w: el.clientWidth, h: el.clientHeight });
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  useEffect(() => {
    apply(viewRef.current);
  }, [imgW, imgH, stage.w, stage.h]);

  // 뒤 페이지 스크롤 잠금 + 열릴 때 닫기 버튼에 포커스, 닫히면 원래 그림 버튼으로 포커스 복귀
  useEffect(() => {
    const html = document.documentElement;
    const body = document.body;
    const prev = { html: html.style.overflow, body: body.style.overflow, pad: body.style.paddingRight };
    const scrollbar = window.innerWidth - html.clientWidth; // 스크롤바가 사라져 화면이 밀리지 않게
    html.style.overflow = 'hidden';
    body.style.overflow = 'hidden';
    if (scrollbar > 0) body.style.paddingRight = `${scrollbar}px`;
    const opener = document.activeElement;
    closeBtnRef.current?.focus();
    return () => {
      html.style.overflow = prev.html;
      body.style.overflow = prev.body;
      body.style.paddingRight = prev.pad;
      opener?.focus?.({ preventScroll: true });
    };
  }, []);

  // 키보드: Esc 닫기, +/− 확대·축소, Tab은 창 안에서만 돌게
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onCloseRef.current();
      } else if (e.key === '+' || e.key === '=') {
        e.preventDefault();
        zoomAt(viewRef.current.s * STEP, 0, 0, true);
      } else if (e.key === '-' || e.key === '_') {
        e.preventDefault();
        zoomAt(viewRef.current.s / STEP, 0, 0, true);
      } else if (e.key === 'Tab') {
        const items = [...dialogRef.current.querySelectorAll('button:not([disabled])')];
        if (!items.length) return;
        e.preventDefault();
        const i = items.indexOf(document.activeElement);
        const next = e.shiftKey ? (i <= 0 ? items.length - 1 : i - 1) : (i === -1 || i === items.length - 1 ? 0 : i + 1);
        items[next].focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // 마우스 휠 확대 (페이지가 같이 스크롤되지 않게 passive: false로 등록)
  useEffect(() => {
    const el = dialogRef.current;
    const onWheel = (e) => {
      e.preventDefault();
      let dy = e.deltaY * (e.deltaMode === 1 ? 40 : e.deltaMode === 2 ? 800 : 1);
      dy = Math.max(-100, Math.min(100, dy));
      const { px, py } = pointFromCenter(e.clientX, e.clientY);
      zoomAt(viewRef.current.s * Math.exp(-dy * 0.002), px, py, false);
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, []);

  // 드래그 이동과 두 손가락 확대 (마우스·터치·펜 공통 Pointer Events)
  const pointers = useRef(new Map());
  const gesture = useRef(null);
  const tapOnBackdrop = useRef(false); // 바깥 영역을 움직임 없이 눌렀다 뗐는지

  const startGesture = () => {
    const pts = [...pointers.current.values()];
    if (pts.length === 1) {
      gesture.current = { type: 'pan', sx: pts[0].x, sy: pts[0].y, view: viewRef.current };
    } else if (pts.length >= 2) {
      const [a, b] = pts;
      const { px, py } = pointFromCenter((a.x + b.x) / 2, (a.y + b.y) / 2);
      gesture.current = { type: 'pinch', dist: Math.hypot(a.x - b.x, a.y - b.y) || 1, mx: px, my: py, view: viewRef.current };
    } else {
      gesture.current = null;
    }
  };

  const onPointerDown = (e) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.current.size === 1) tapOnBackdrop.current = e.target === stageRef.current;
    else tapOnBackdrop.current = false;
    stageRef.current.setPointerCapture(e.pointerId);
    startGesture();
  };

  const onPointerMove = (e) => {
    if (!pointers.current.has(e.pointerId)) return;
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const g = gesture.current;
    if (!g) return;
    const pts = [...pointers.current.values()];
    if (g.type === 'pan') {
      const dx = pts[0].x - g.sx;
      const dy = pts[0].y - g.sy;
      if (Math.hypot(dx, dy) > 4) tapOnBackdrop.current = false;
      if (g.view.s > 1) {
        setDragging(true);
        apply({ s: g.view.s, x: g.view.x + dx, y: g.view.y + dy });
      }
    } else {
      const [a, b] = pts;
      const { px, py } = pointFromCenter((a.x + b.x) / 2, (a.y + b.y) / 2);
      const s = clampScale(g.view.s * (Math.hypot(a.x - b.x, a.y - b.y) / g.dist));
      const k = s / g.view.s;
      apply({ s, x: px - (g.mx - g.view.x) * k, y: py - (g.my - g.view.y) * k });
    }
  };

  const onPointerEnd = (e) => {
    if (!pointers.current.has(e.pointerId)) return;
    pointers.current.delete(e.pointerId);
    if (pointers.current.size === 0) setDragging(false);
    startGesture(); // 두 손가락 중 하나를 떼면 남은 손가락으로 이어서 이동
  };

  // 바깥 영역 클릭으로 닫기 (드래그나 두 손가락 조작 뒤에는 닫지 않음)
  const onStageClick = () => {
    if (tapOnBackdrop.current) onClose();
  };

  return createPortal(
    <div
      ref={dialogRef}
      className="lb"
      role="dialog"
      aria-modal="true"
      aria-label={alt}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="lb-toolbar">
        <button
          type="button"
          className="lb-btn"
          aria-label="축소"
          disabled={view.s <= MIN_SCALE}
          onClick={() => zoomAt(view.s / STEP, 0, 0, true)}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true"><path d="M5 12h14" /></svg>
        </button>
        <button
          type="button"
          className="lb-btn"
          aria-label="확대"
          disabled={view.s >= MAX_SCALE}
          onClick={() => zoomAt(view.s * STEP, 0, 0, true)}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>
        </button>
        <button ref={closeBtnRef} type="button" className="lb-btn" aria-label="닫기" onClick={onClose}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
        </button>
      </div>

      <div
        ref={stageRef}
        className={`lb-stage${view.s > 1 ? ' zoomed' : ''}${dragging ? ' dragging' : ''}`}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerEnd}
        onPointerCancel={onPointerEnd}
        onClick={onStageClick}
      >
        <img
          ref={imgRef}
          className="lb-img"
          src={src}
          alt={alt}
          draggable={false}
          onLoad={onImgLoad}
          style={{
            width: imgW || undefined,
            height: imgH || undefined,
            visibility: natural ? 'visible' : 'hidden',
            transform: `translate(calc(-50% + ${view.x}px), calc(-50% + ${view.y}px)) scale(${view.s})`,
            transition: smooth ? 'transform .18s ease' : 'none',
          }}
        />
      </div>

      <p className="lb-caption">▲ {caption}</p>
    </div>,
    document.body
  );
}
