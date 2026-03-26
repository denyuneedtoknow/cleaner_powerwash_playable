import { useEffect, useMemo, useState } from "react";
import "./PlayableContainer.css";

const PHONE_PRESETS = [
  { width: 390, height: 844 },
  { width: 430, height: 932 },
  { width: 305, height: 500 },
  { width: 375, height: 634 },
  { width: 428, height: 751 },
  { width: 375, height: 553 },
  { width: 355, height: 662 },
];

const TABLET_PRESETS = [
  { width: 1024, height: 1247 },
  { width: 768, height: 1024 },
  { width: 820, height: 1180 },
  { width: 1024, height: 1366 },
];

function getViewportSize() {
  const vv = window.visualViewport;
  const width = Math.round(vv?.width || window.innerWidth);
  const height = Math.round(vv?.height || window.innerHeight);
  return { width, height };
}

function toOrientationResolution(resolution, isLandscape) {
  if (!isLandscape) {
    return resolution;
  }

  return {
    width: resolution.height,
    height: resolution.width,
  };
}

function matchesKnownResolution(width, height, resolutions) {
  return resolutions.some((resolution) => {
    const portraitMatch = resolution.width === width && resolution.height === height;
    const landscapeMatch = resolution.width === height && resolution.height === width;
    return portraitMatch || landscapeMatch;
  });
}

export default function PlayableContainer({ children, onClick, frameClassName = "" }) {
  const [viewport, setViewport] = useState(() =>
    typeof window === "undefined" ? { width: 390, height: 844 } : getViewportSize(),
  );

  useEffect(() => {
    if (typeof window === "undefined") {
      return undefined;
    }

    const handleResize = () => setViewport(getViewportSize());
    window.addEventListener("resize", handleResize);
    window.visualViewport?.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
      window.visualViewport?.removeEventListener("resize", handleResize);
    };
  }, []);

  const { width, height } = viewport;
  const isLandscape = width > height;
  const minEdge = Math.min(width, height);
  const isTabletViewport = minEdge >= 768 || matchesKnownResolution(width, height, TABLET_PRESETS);

  const targetResolution = useMemo(() => {
    if (!isTabletViewport) {
      return { width, height };
    }

    return toOrientationResolution(PHONE_PRESETS[0], isLandscape);
  }, [height, isLandscape, isTabletViewport, width]);

  const style = {
    "--frame-width": targetResolution.width,
    "--frame-height": targetResolution.height,
  };

  const rootClassName = `playable${isTabletViewport ? " playable--tablet" : " playable--phone"}${isLandscape ? " playable--landscape" : " playable--portrait"}`;
  const deviceClassName = `device device--phone${frameClassName ? ` ${frameClassName}` : ""}`;

  return (
    <div className={rootClassName} onClick={onClick} style={style}>
      <div className={deviceClassName}>
        <div className="device__screen playable__content">{children}</div>
      </div>
    </div>
  );
}
