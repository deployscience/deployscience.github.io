"use client";

import { useEffect, useRef } from "react";
import {
  formationCount,
  FormationContext,
  getFormation,
} from "@/lib/formations";
import { SpatialHash } from "@/lib/spatialHash";

type GridBuffers = {
  total: number;
  spacing: number;
  widthWorld: number;
  depthWorld: number;
  positionsX: Float32Array;
  positionsZ: Float32Array;
  screenX: Float32Array;
  screenY: Float32Array;
  depthAlpha: Float32Array;
  depthRatio: Float32Array;
  noiseSeed: Float32Array;
};

type NavigatorExtended = Navigator & {
  userAgentData?: {
    mobile?: boolean;
  };
  connection?: {
    saveData?: boolean;
    effectiveType?: string;
  };
};

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

const smoothstep = (edge0: number, edge1: number, x: number) => {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
};

const randomBetween = (min: number, max: number) =>
  min + Math.random() * (max - min);

const createGrid = (
  width: number,
  height: number,
  qualityScale = 1,
): GridBuffers => {
  const area = Math.max(width * height, 1);
  const quality = clamp(qualityScale, 0.35, 1);
  const baseTarget = Math.floor(area / 120);
  const targetPoints = clamp(Math.floor(baseTarget * quality), 4000, 32000);
  const spacing = clamp(Math.sqrt(area / targetPoints), 10, 26);
  const columns = Math.floor(width / spacing) + 26;
  const rows = Math.floor(height / spacing) + 40;
  const depthSpacing = spacing * 0.78;
  const strideForDepth = (ratio: number) => {
    if (ratio > 0.85) return 5;
    if (ratio > 0.7) return 4;
    if (ratio > 0.5) return 2;
    return 1;
  };

  let total = 0;
  const cullThreshold = rows * 0.95;
  for (let row = 0; row < rows; row += 1) {
    const ratio = row / rows;
    const stride = strideForDepth(ratio);
    for (let col = 0; col < columns; col += 1) {
      if (row > cullThreshold && (row + col) % 2 === 0) continue;
      if (stride > 1 && (row + col) % stride !== 0) continue;
      total += 1;
    }
  }

  const positionsX = new Float32Array(total);
  const positionsZ = new Float32Array(total);
  const screenX = new Float32Array(total);
  const screenY = new Float32Array(total);
  const depthAlpha = new Float32Array(total);
  const depthRatio = new Float32Array(total);
  const noiseSeed = new Float32Array(total);

  const widthWorld = columns * spacing;
  const depthWorld = rows * depthSpacing;
  let ptr = 0;

  for (let row = 0; row < rows; row += 1) {
    const z = row * depthSpacing;
    const ratio = row / rows;
    const stride = strideForDepth(ratio);
    for (let col = 0; col < columns; col += 1) {
      if (row > cullThreshold && (row + col) % 2 === 0) continue;
      if (stride > 1 && (row + col) % stride !== 0) continue;
      const x = col * spacing - widthWorld * 0.5;
      positionsX[ptr] = x;
      positionsZ[ptr] = z;
      screenX[ptr] = 0;
      screenY[ptr] = 0;
      const fade = Math.pow(1 - ratio, 1.15);
      depthAlpha[ptr] = clamp(0.06 + fade * 0.9, 0.04, 1);
      depthRatio[ptr] = ratio;
      noiseSeed[ptr] = Math.random() * Math.PI * 2;
      ptr += 1;
    }
  }

  return {
    total,
    spacing,
    widthWorld,
    depthWorld,
    positionsX,
    positionsZ,
    screenX,
    screenY,
    depthAlpha,
    depthRatio,
    noiseSeed,
  };
};

export default function DotWaveCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    const camera = {
      y: 70,
      z: 210,
      fov: 520,
      tilt: 0.34,
    };

    const narrowViewportMedia = window.matchMedia("(max-width: 768px)");
    let dprCap = 2;
    let qualityScale = 1;
    const computeQualitySettings = () => {
      const nav = navigator as NavigatorExtended;
      const connection = nav.connection;
      const saveData = connection?.saveData;
      const effectiveType = connection?.effectiveType || "";
      const uaMobile = nav.userAgentData?.mobile;
      const isSlowConnection =
        effectiveType === "slow-2g" || effectiveType === "2g";
      const lowPower =
        !!saveData || isSlowConnection || !!uaMobile || narrowViewportMedia.matches;
      dprCap = lowPower ? 1 : 2;
      qualityScale = lowPower ? 0.55 : 1;
    };
    computeQualitySettings();

    let dpr = Math.min(window.devicePixelRatio || 1, dprCap);
    let grid = createGrid(width, height, qualityScale);
    let dotRadius = 1.35;
    let dotDiameter = dotRadius * 2;
    const hash = new SpatialHash(dotDiameter * 1.05);
    let dotSprite: HTMLCanvasElement | null = null;

    const buildDotSprite = () => {
      const sprite = document.createElement("canvas");
      const spriteSize = Math.max(2, Math.ceil(dotDiameter * dpr) + 2);
      sprite.width = spriteSize;
      sprite.height = spriteSize;
      const spriteCtx = sprite.getContext("2d");
      if (!spriteCtx) return null;
      spriteCtx.fillStyle = "#ffffff";
      spriteCtx.beginPath();
      spriteCtx.arc(
        spriteSize / 2,
        spriteSize / 2,
        (dotDiameter * dpr) / 2,
        0,
        Math.PI * 2,
      );
      spriteCtx.fill();
      return sprite;
    };

    const pointer = {
      x: 0,
      z: 0,
      targetX: 0,
      targetZ: 0,
      strength: 0,
      targetStrength: 0,
    };

    const pointerRadius = () => grid.spacing * 7.5;

    const pointerToWorld = (clientX: number, clientY: number) => {
      const normX = clientX / width - 0.5;
      const normZ = clientY / height;
      pointer.targetX = normX * grid.widthWorld * 0.8;
      pointer.targetZ = normZ * grid.depthWorld;
      pointer.targetStrength = 1;
    };

    let pendingPointerEvent: PointerEvent | null = null;
    let pointerMoveFrame = 0;
    const flushPointerMove = () => {
      pointerMoveFrame = 0;
      if (!pendingPointerEvent) return;
      pointerToWorld(
        pendingPointerEvent.clientX,
        pendingPointerEvent.clientY,
      );
      pendingPointerEvent = null;
    };

    const handlePointerMove = (event: PointerEvent) => {
      pendingPointerEvent = event;
      if (!pointerMoveFrame) {
        pointerMoveFrame = window.requestAnimationFrame(flushPointerMove);
      }
    };

    const dampPointer = () => {
      pointer.targetStrength = 0;
    };

    let frameId = 0;
    let simTime = 0;
    let lastRenderTime = 0;
    const maxFPS = 30;
    const minFrameDelay = 1000 / maxFPS;
    let isAnimating = false;
    let isCanvasVisible = true;
    let reduceMotion = false;

    let activeFormation = 0;
    let transitioningTo = 1;
    let isTransitioning = false;
    let transitionStart = 0;
    let transitionDuration = 3;
    let nextSwitchAt = randomBetween(10, 18);

    const formationContext: FormationContext = {
      time: 0,
      drift: 0,
      vortexCenter: { x: 0, z: 0 },
      shearShift: 0,
    };

    const triggerTransition = () => {
      isTransitioning = true;
      transitionStart = simTime;
      transitionDuration = randomBetween(2, 4);
      let candidate = transitioningTo;
      while (candidate === activeFormation) {
        candidate = Math.floor(Math.random() * formationCount);
      }
      transitioningTo = candidate;
      nextSwitchAt = simTime + randomBetween(10, 18);
    };

    // Lightweight screen-space relaxation pass keeps dots from overlapping,
    // even when the projection squeezes the grid.
    const relax = (iterations: number) => {
      const minDist = dotDiameter * 1.05;
      const minDistSq = minDist * minDist;
      for (let iter = 0; iter < iterations; iter += 1) {
        hash.reset();
        for (let i = 0; i < grid.total; i += 1) {
          hash.insert(grid.screenX[i], grid.screenY[i], i);
        }
        for (let i = 0; i < grid.total; i += 1) {
          const ix = grid.screenX[i];
          const iy = grid.screenY[i];
          hash.forEachNeighbor(ix, iy, (neighbor) => {
            if (neighbor <= i) return;
            const jx = grid.screenX[neighbor];
            const jy = grid.screenY[neighbor];
            const dx = ix - jx;
            const dy = iy - jy;
            const distSq = dx * dx + dy * dy;
            if (distSq >= minDistSq || distSq === 0) return;
            const dist = Math.sqrt(distSq);
            const push = (minDist - dist) * 0.5;
            const nx = dx / (dist || 1);
            const ny = dy / (dist || 1);
            grid.screenX[i] = ix + nx * push;
            grid.screenY[i] = iy + ny * push;
            grid.screenX[neighbor] = jx - nx * push;
            grid.screenY[neighbor] = jy - ny * push;
          });
        }
      }
    };

    const renderFrame = (delta: number) => {
      const timeScale = reduceMotion ? 0 : 1;
      simTime += delta * timeScale;

      if (!isTransitioning && simTime >= nextSwitchAt) {
        triggerTransition();
      }

      let mix = 0;
      if (isTransitioning) {
        const phase = (simTime - transitionStart) / transitionDuration;
        mix = smoothstep(0, 1, phase);
        if (phase >= 1) {
          activeFormation = transitioningTo;
          isTransitioning = false;
          mix = 0;
        }
      }

      formationContext.time = simTime;
      formationContext.drift += delta * 0.2 * timeScale;
      formationContext.vortexCenter.x =
        Math.sin(simTime * 0.25) * grid.widthWorld * 0.15;
      formationContext.vortexCenter.z =
        (Math.sin(simTime * 0.18) * 0.5 + 0.5) * grid.depthWorld * 0.6;
      formationContext.shearShift = Math.sin(simTime * 0.12) * 160;

      pointer.x += (pointer.targetX - pointer.x) * 0.08;
      pointer.z += (pointer.targetZ - pointer.z) * 0.08;
      const pointerSmoothing =
        pointer.targetStrength < pointer.strength ? 0.12 : 0.06;
      pointer.strength +=
        (pointer.targetStrength - pointer.strength) * pointerSmoothing;

      ctx.fillStyle = "#000000";
      ctx.fillRect(0, 0, width, height);
      ctx.fillStyle = "#ffffff";

      const baseFormation = getFormation(activeFormation);
      const nextFormation = getFormation(transitioningTo);
      const pointerR = pointerRadius();
      const pointerInvRadius = 1 / Math.max(pointerR * pointerR, 1);

      for (let i = 0; i < grid.total; i += 1) {
        const x = grid.positionsX[i];
        const z = grid.positionsZ[i];
        const heightA = baseFormation(x, z, formationContext);
        const heightB = nextFormation(x, z, formationContext);
        const blended = heightA + (heightB - heightA) * mix;
        const noise =
          Math.sin(simTime * 0.6 + grid.noiseSeed[i]) * 1.2 +
          Math.cos(simTime * 0.35 + grid.noiseSeed[i] * 0.5) * 0.8;

        let pointerLift = 0;
        if (pointer.strength > 0.01) {
          const dx = x - pointer.x;
          const dz = z - pointer.z;
          const distSq = dx * dx + dz * dz;
          const falloff = Math.exp(-distSq * pointerInvRadius);
          pointerLift = falloff * 14 * pointer.strength;
        }

        const worldY = blended + noise + pointerLift + z * camera.tilt;
        const depth = z + camera.z;
        const scale = camera.fov / depth;
        const sx = width * 0.5 + x * scale;
        const sy = height * 0.6 + (worldY - camera.y) * scale;
        grid.screenX[i] = sx;
        grid.screenY[i] = sy;
      }

      const shouldRelax = pointer.strength > 0.05 || isTransitioning;
      if (shouldRelax) {
        relax(1);
      }

      if (!dotSprite) {
        dotSprite = buildDotSprite();
      }
      const sprite = dotSprite;
      if (!sprite) {
        return;
      }

      for (let i = 0; i < grid.total; i += 1) {
        const depthRatio = grid.depthRatio[i];
        const depthFade = Math.pow(1 - depthRatio, 1.45);
        const alpha = clamp(grid.depthAlpha[i] * depthFade, 0.04, 1);
        ctx.globalAlpha = alpha;
        ctx.drawImage(
          sprite,
          grid.screenX[i] - dotRadius,
          grid.screenY[i] - dotRadius,
          dotDiameter,
          dotDiameter,
        );
      }
      ctx.globalAlpha = 1;
    };

    const render = (timestamp: number) => {
      if (!isAnimating) return;
      frameId = window.requestAnimationFrame(render);
      if (!lastRenderTime) {
        lastRenderTime = timestamp;
      }
      const elapsed = timestamp - lastRenderTime;
      if (elapsed < minFrameDelay) {
        return;
      }
      lastRenderTime = timestamp;
      const delta = Math.min(elapsed, 1000) / 1000;
      renderFrame(delta);
    };

    const startAnimation = () => {
      if (isAnimating) return;
      if (reduceMotion || document.hidden || !isCanvasVisible) {
        renderFrame(0);
        return;
      }
      isAnimating = true;
      lastRenderTime = 0;
      frameId = window.requestAnimationFrame(render);
    };

    const stopAnimation = () => {
      if (!isAnimating) return;
      isAnimating = false;
      window.cancelAnimationFrame(frameId);
      frameId = 0;
    };

    const updateAnimationState = () => {
      if (reduceMotion || document.hidden || !isCanvasVisible) {
        stopAnimation();
        renderFrame(0);
        return;
      }
      startAnimation();
    };

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      computeQualitySettings();
      dpr = Math.min(window.devicePixelRatio || 1, dprCap);
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.imageSmoothingEnabled = true;
      dotRadius = clamp(width / 1100 + 1.15, 1.2, 2.1);
      dotDiameter = dotRadius * 2;
      hash.setCellSize(dotDiameter * 1.1);
      grid = createGrid(width, height, qualityScale);
      dotSprite = buildDotSprite();
      if (!isAnimating || reduceMotion) {
        renderFrame(0);
      }
    };

    resize();

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    reduceMotion = motionQuery.matches;
    updateAnimationState();

    const handleMotion = (event: MediaQueryListEvent) => {
      reduceMotion = event.matches;
      updateAnimationState();
    };
    const detachMotionListener = (() => {
      if (typeof motionQuery.addEventListener === "function") {
        motionQuery.addEventListener("change", handleMotion);
        return () =>
          motionQuery.removeEventListener("change", handleMotion);
      }
      const legacy = motionQuery as MediaQueryList & {
        addListener?: (cb: (event: MediaQueryListEvent) => void) => void;
        removeListener?: (cb: (event: MediaQueryListEvent) => void) => void;
      };
      legacy.addListener?.(handleMotion);
      return () => legacy.removeListener?.(handleMotion);
    })();

    const handleVisibilityChange = () => {
      updateAnimationState();
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    window.addEventListener("pointermove", handlePointerMove);
    window.addEventListener("pointerdown", handlePointerMove);
    window.addEventListener("pointerup", dampPointer);
    window.addEventListener("pointerleave", dampPointer);
    window.addEventListener("blur", dampPointer);
    window.addEventListener("resize", resize);

    const canvasObserver =
      "IntersectionObserver" in window
        ? new IntersectionObserver((entries) => {
            const [entry] = entries;
            isCanvasVisible = entry ? entry.isIntersecting : true;
            updateAnimationState();
          })
        : null;
    canvasObserver?.observe(canvas);

    return () => {
      stopAnimation();
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerdown", handlePointerMove);
      window.removeEventListener("pointerup", dampPointer);
      window.removeEventListener("pointerleave", dampPointer);
      window.removeEventListener("blur", dampPointer);
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      detachMotionListener();
      if (pointerMoveFrame) {
        window.cancelAnimationFrame(pointerMoveFrame);
      }
      canvasObserver?.disconnect();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="dot-wave-canvas"
      aria-hidden="true"
    ></canvas>
  );
}
