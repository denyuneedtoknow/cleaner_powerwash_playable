import React, { useEffect, useState, useRef } from "react";
import "./AppleStorage.css";
import cleanerLogo from "../../../public/images/cleaner_logo.png";
import storageLocalizationMap from "./storageLocalization.js";

const totalGB = 128;
const freeGB = 50;
const usedGBBeforeFree = totalGB - freeGB;
const usedPercentBeforeFree = (usedGBBeforeFree / totalGB) * 100;

const initialSegments = [
  { labelKey: "segmentApps", color: "#FF3B30", percentage: 65 },
  { labelKey: "segmentMessages", color: "#34C759", percentage: 15 },
  { labelKey: "segmentMedia", color: "#AF52DE", percentage: 12 },
  { labelKey: "segmentSystemData", color: "#FF9500", percentage: 8 },
];

function buildSegmentsWithFree() {
  return initialSegments.map((s) => ({
    ...s,
    percentage: (s.percentage / 100) * usedPercentBeforeFree,
  }));
}

const segmentsWithFree = buildSegmentsWithFree();

function replaceTemplate(str, vars) {
  return str.replace(/\{\{(\w+)\}\}/g, (_, key) => (vars[key] != null ? String(vars[key]) : ""));
}

/**
 * Стрілка-підказка (dragArrowVisible):
 * - Кут: `dragArrowRotationDeg` (градуси, обертання після translateY).
 * - Зсув по вертикалі перед поворотом: `dragArrowTranslateY` (напр. '-50%' — центр по top).
 * - Положення/розмір: за замовчуванням у `AppleStorage.css` (`.apple-storage__drag-arrow`), або передай `dragArrowStyle`
 *   (top, right, left, bottom, width, transformOrigin тощо; не задавай `transform` — його формує компонент).
 */
export default function AppleStorage({
  lang,
  initialOnly = false,
  dragArrowVisible = false,
  dragArrowRotationDeg = 12,
  dragArrowTranslateY = "-50%",
  dragArrowStyle,
}) {
  const locale = storageLocalizationMap.get(lang) || storageLocalizationMap.get("en");

  const [showFreeSpace, setShowFreeSpace] = useState(false);
  const [segments, setSegments] = useState(initialSegments);
  const [animatedPercentages, setAnimatedPercentages] = useState(
    initialOnly ? initialSegments.map((s) => s.percentage) : initialSegments.map(() => 0)
  );
  const [logoVisible, setLogoVisible] = useState(false);
  const [logoOffset, setLogoOffset] = useState(0);
  const logoStartRef = useRef(null);
  const storageSwitchedRef = useRef(false);

  const usedGB = showFreeSpace ? usedGBBeforeFree : 128;

  const summaryText = replaceTemplate(locale.summaryUsed, { used: usedGB, total: totalGB });

  const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);

  // Через 1 с показуємо лого (тільки якщо не initialOnly)
  useEffect(() => {
    if (initialOnly) return;
    const t = setTimeout(() => setLogoVisible(true), 1000);
    return () => clearTimeout(t);
  }, [initialOnly]);

  // Анімація проїзду лого; через 1500 ms — показуємо вільне місце (пропускаємо в initialOnly)
  const switchStorageAfterMs = 1500;
  useEffect(() => {
    if (initialOnly || !logoVisible) return;
    logoStartRef.current = null;
    storageSwitchedRef.current = false;
    let rafId;

    const animate = (timestamp) => {
      if (logoStartRef.current == null) logoStartRef.current = timestamp;
      const elapsed = timestamp - logoStartRef.current;
      const duration = 3200;
      const progress = Math.min(elapsed / duration, 1);
      const eased = easeOutCubic(progress);
      setLogoOffset(eased);

      if (elapsed >= switchStorageAfterMs && !storageSwitchedRef.current) {
        storageSwitchedRef.current = true;
        setLogoVisible(false);
        setShowFreeSpace(true);
        setSegments(segmentsWithFree);
        setAnimatedPercentages(segmentsWithFree.map(() => 0));
      }

      if (progress < 1) {
        rafId = requestAnimationFrame(animate);
      }
    };

    rafId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(rafId);
  }, [initialOnly, logoVisible]);

  // Анімація заповнення сегментів бару (пропускаємо в initialOnly)
  useEffect(() => {
    if (initialOnly) return;
    const targets = segments.map((s) => s.percentage);
    let startTime;

    const animate = (timestamp) => {
      if (!startTime) startTime = timestamp;
      const progress = Math.min((timestamp - startTime) / 800, 1);
      const current = targets.map((target) => target * easeOutCubic(progress));
      setAnimatedPercentages(current);
      if (progress < 1) requestAnimationFrame(animate);
    };

    requestAnimationFrame(animate);
  }, [initialOnly, segments]);

  // Щоб при зміні кількості сегментів не показувати старі значення (напр. segmentApps)
  const displayPercentages =
    segments.length === animatedPercentages.length ? animatedPercentages : segments.map(() => 0);

  let xOffset = 0;
  const barHeight = 24;
  const barWidth = 520;
  const trackRx = barHeight / 2;

  return (
    <div className="apple-storage-root">
      <div className="apple-storage">
        <div className="apple-storage__wrap">
          {logoVisible && (
          <img
            src={cleanerLogo}
            alt=""
            className="apple-storage__logo"
            style={{
              transform: `translateY(-50%) translateX(${-logoOffset * 650}%)`,
            }}
            aria-hidden
          />
          )}
          <div className="apple-storage__header">
          <span className="apple-storage__title">{locale.title}</span>
          <span className="apple-storage__summary">{summaryText}</span>
          </div>

          <svg
          width="100%"
          height={barHeight + 4}
          viewBox={`0 0 ${barWidth} ${barHeight + 4}`}
            className="apple-storage__svg"
          >
            <defs>
              <filter id="shadow" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur in="SourceAlpha" stdDeviation="2" />
                <feOffset dx="0" dy="1" result="offsetblur" />
                <feComponentTransfer>
                  <feFuncA type="linear" slope="0.3" />
                </feComponentTransfer>
                <feMerge>
                  <feMergeNode />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {/* Фон бару — закруглений прямокутник */}
            <rect
              x="0"
              y="2"
              width={barWidth}
              height={barHeight}
              rx={trackRx}
              ry={trackRx}
              fill="#E5E5EA"
            />

            {/* Сегменти — звичайні прямокутники (без rx) */}
            {segments.map((segment, index) => {
              const width = (displayPercentages[index] / 100) * barWidth;
              const segmentX = xOffset;
              xOffset += width;

              return (
                <rect
                  key={index}
                  x={segmentX}
                  y="2"
                  width={width}
                  height={barHeight}
                  fill={segment.color}
                  style={{ transition: "width 0.1s linear" }}
                />
              );
            })}
          </svg>

          <div className="apple-storage__legend">
            {segments.map((segment) => (
              <div key={segment.labelKey} className="apple-storage__legend-item">
                <div
                  className="apple-storage__legend-dot"
                  style={{ backgroundColor: segment.color }}
                />
                <span className="apple-storage__legend-label">{locale[segment.labelKey]}</span>
                <span className="apple-storage__legend-pct">({Math.round(segment.percentage)}%)</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {dragArrowVisible && (
        <div
          className="apple-storage__drag-arrow"
          style={{
            ...dragArrowStyle,
            transform: `translateY(${dragArrowTranslateY}) rotate(${dragArrowRotationDeg}deg)`,
          }}
          aria-hidden
        >
          <svg
            className="apple-storage__drag-arrow-svg"
            viewBox="0 0 400 400"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M35 262C160.529 140.938 328.006 207.285 361 215.518"
              stroke="currentColor"
              strokeOpacity={0.95}
              strokeWidth={16}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M343.69 143C355.23 190.289 361 214.681 361 216.177C361 218.421 327.488 234.13 312 258"
              stroke="currentColor"
              strokeOpacity={0.95}
              strokeWidth={16}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      )}
    </div>
  );
}
