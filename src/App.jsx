import { useEffect, useRef, useState, useCallback } from "react";
import "./styles.css";
import openStore from "../builder/openStoreScript";
import AppleStorage from "./components/AppleStorage/AppleStorage";
import localizationMap from "./locales";
import cleanerLogo from "../public/images/cleaner_logo.png";
import pointer from "../public/images/pointer.png";
import bgImage from "../public/images/bg.jpg";

const lang = language || "en";
const s = localizationMap.get(lang) || localizationMap.get("en");

const BRUSH_RADIUS = 55;
const CHECK_INTERVAL = 8;
// 95% of storage area cleared = win (5% margin for edge pixels)
const AREA_WIN_THRESHOLD = 0.95;

function generateDirt(canvas) {
  const ctx = canvas.getContext("2d");
  const { width, height } = canvas;

  ctx.fillStyle = "#2a1a0e";
  ctx.fillRect(0, 0, width, height);

  for (let i = 0; i < 60; i++) {
    const x = Math.random() * width;
    const y = Math.random() * height;
    const rx = 40 + Math.random() * 120;
    const ry = rx * (0.4 + Math.random() * 0.7);
    const angle = Math.random() * Math.PI;
    const grad = ctx.createRadialGradient(x, y, 0, x, y, Math.max(rx, ry));
    grad.addColorStop(0, `rgba(10, 5, 2, ${0.5 + Math.random() * 0.45})`);
    grad.addColorStop(1, "rgba(10, 5, 2, 0)");
    ctx.fillStyle = grad;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.scale(1, ry / rx);
    ctx.beginPath();
    ctx.arc(0, 0, rx, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  for (let i = 0; i < 80; i++) {
    const x = Math.random() * width;
    const y = Math.random() * height;
    const r = 8 + Math.random() * 40;
    ctx.fillStyle = `rgba(55, 35, 15, ${0.25 + Math.random() * 0.35})`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  for (let i = 0; i < 300; i++) {
    const x = Math.random() * width;
    const y = Math.random() * height;
    const r = 1 + Math.random() * 5;
    ctx.fillStyle = `rgba(0, 0, 0, ${0.15 + Math.random() * 0.3})`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
}

// Check only pixels within the storage element's bounding rect
function checkStorageAreaCleared(canvas, storageEl) {
  if (!storageEl) return false;
  const rect = storageEl.getBoundingClientRect();
  const x = Math.max(0, Math.floor(rect.left));
  const y = Math.max(0, Math.floor(rect.top));
  const w = Math.min(canvas.width - x, Math.ceil(rect.width));
  const h = Math.min(canvas.height - y, Math.ceil(rect.height));
  if (w <= 0 || h <= 0) return false;

  const ctx = canvas.getContext("2d");
  const data = ctx.getImageData(x, y, w, h).data;
  let transparent = 0;
  const total = data.length / 4;
  for (let i = 3; i < data.length; i += 4) {
    if (data[i] < 128) transparent++;
  }
  return transparent / total >= AREA_WIN_THRESHOLD;
}

export default function App() {
  const canvasRef = useRef(null);
  const screenRef = useRef(null);
  const storageRef = useRef(null);
  const ctaRef = useRef(null);
  const isDraggingRef = useRef(false);
  const [isDragging, setIsDragging] = useState(false);
  const strokeCountRef = useRef(0);
  const [brushPos, setBrushPos] = useState(null);
  const [interacted, setInteracted] = useState(false);
  const [won, setWon] = useState(false);
  const [showCta, setShowCta] = useState(false);

  useEffect(() => {
    if (!won) return;
    const t = setTimeout(() => setShowCta(true), 3400);
    return () => clearTimeout(t);
  }, [won]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      generateDirt(canvas);
    };
    resize();
    window.addEventListener("resize", resize);
    return () => window.removeEventListener("resize", resize);
  }, []);


  const scratch = useCallback((clientX, clientY) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    ctx.globalCompositeOperation = "destination-out";
    const grad = ctx.createRadialGradient(clientX, clientY, 0, clientX, clientY, BRUSH_RADIUS);
    grad.addColorStop(0, "rgba(0,0,0,1)");
    grad.addColorStop(0.6, "rgba(0,0,0,0.8)");
    grad.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(clientX, clientY, BRUSH_RADIUS, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalCompositeOperation = "source-over";

    strokeCountRef.current++;
    if (strokeCountRef.current % CHECK_INTERVAL === 0) {
      if (checkStorageAreaCleared(canvas, storageRef.current)) {
        // Clear entire canvas instantly before triggering win
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        setWon(true);
      }
    }
  }, []);

  const getPos = (e) =>
    e.touches ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : { x: e.clientX, y: e.clientY };

  const handleStart = useCallback(
    (e) => {
      if (ctaRef.current?.contains(e.target)) return;
      if (e.cancelable) e.preventDefault();
      isDraggingRef.current = true;
      setIsDragging(true);
      setInteracted(true);
      const { x, y } = getPos(e);
      setBrushPos({ x, y });
      scratch(x, y);
    },
    [scratch],
  );

  const handleMove = useCallback(
    (e) => {
      if (e.cancelable) e.preventDefault();
      const { x, y } = getPos(e);
      setBrushPos({ x, y });
      if (isDraggingRef.current) scratch(x, y);
    },
    [scratch],
  );

  const handleEnd = useCallback(() => {
    isDraggingRef.current = false;
    setIsDragging(false);
  }, []);

  useEffect(() => {
    const el = screenRef.current;
    if (!el) return;
    el.addEventListener("touchstart", handleStart, { passive: false });
    el.addEventListener("touchmove", handleMove, { passive: false });
    el.addEventListener("touchend", handleEnd, { passive: false });
    return () => {
      el.removeEventListener("touchstart", handleStart);
      el.removeEventListener("touchmove", handleMove);
      el.removeEventListener("touchend", handleEnd);
    };
  }, [handleStart, handleMove, handleEnd]);

  return (
    <div
      ref={screenRef}
      className="screen"
      onMouseDown={handleStart}
      onMouseMove={handleMove}
      onMouseUp={handleEnd}
      onMouseLeave={handleEnd}
      style={{ cursor: "none", touchAction: "none", userSelect: "none" }}
    >
      <div className="screen__bg" style={{ backgroundImage: `url(${bgImage})` }} />

      <div ref={storageRef} className="screen__storage">
        <AppleStorage key={won ? "anim" : "static"} initialOnly={!won} lang={lang} />
      </div>

      <canvas ref={canvasRef} className={`screen__dirt${won ? " screen__dirt--clearing" : ""}`} />

      {!won && (
        <div className="screen__drag-hint">
          <span>{s.dragHint}</span>
        </div>
      )}

      {brushPos && isDragging && !won && (
        <img
          src={cleanerLogo}
          className={`screen__brush screen__brush--active`}
          style={{ left: brushPos.x, top: brushPos.y }}
          draggable={false}
          alt=""
        />
      )}

      {!interacted && !won && (
        <div className="screen__hint">
          <img src={cleanerLogo} className="screen__hint-logo" draggable={false} alt="" />
          <img src={pointer} className="screen__hint-pointer" draggable={false} alt="" />
        </div>
      )}

      {showCta && (
        <div className="screen__win-title">
          <span>{s.winTitle}</span>
        </div>
      )}

      {showCta && (
        <div ref={ctaRef} className="screen__cta-wrap">
          <button className="screen__cta" onClick={openStore}>
            {s.cta}
          </button>
          <img src={pointer} className="screen__cta-pointer" draggable={false} alt="" />
        </div>
      )}
    </div>
  );
}
