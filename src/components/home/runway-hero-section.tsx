"use client";
/* eslint-disable @next/next/no-img-element */

import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import "@/styles/runway-hero.css";
import { useCart } from "@/hooks/use-cart";
import { formatPrice } from "@/lib/utils";
import type { Product } from "@/types/product";
import type { StorefrontCmsRunwayHero } from "@/lib/services/cms-service";

export interface ResolvedRunwayItem {
  id: string;
  slotLabel: string;
  pinX: number;
  pinY: number;
  tag?: string;
  productId: string;
  slug: string;
  title: string;
  subtitle: string;
  price: number;
  image: string;
  sizes: string[];
  colors: { name: string; hex: string }[];
  stock: number;
}

export interface ResolvedRunwayLook {
  id: string;
  name: string;
  modelImage: string;
  modelImageAlt: string;
  bundleDiscountPercent: number;
  items: ResolvedRunwayItem[];
}

interface PhysicsBody {
  index: number;
  look: number;
  x: number;
  g: number;
  v: number;
  goal: number;
  from: number;
  trip: boolean;
  w: number;
  opacity: number;
  blur: number;
  vis: boolean;
  pe: boolean;
}

function clamp(v: number, lo: number, hi: number) {
  return Math.max(lo, Math.min(hi, v));
}

function wrapMod(n: number, m: number) {
  return ((n % m) + m) % m;
}

interface RunwayHeroSectionProps {
  cmsRunway?: StorefrontCmsRunwayHero;
  products?: Product[];
}

export function RunwayHeroSection({
  cmsRunway,
  products = [],
}: RunwayHeroSectionProps) {
  const router = useRouter();
  const { addItem, openCart } = useCart();

  // Resolve real CMS looks strictly against live database products
  const resolvedConfig = useMemo(() => {
    const activeLooks = [...(cmsRunway?.looks || [])]
      .filter((l) => l.isActive !== false && Boolean(l.modelImage))
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

    const resolvedLooks: ResolvedRunwayLook[] = activeLooks
      .map((look, lIdx) => {
        const resolvedItems: ResolvedRunwayItem[] = (look.items || [])
          .map((rawItem, iIdx): ResolvedRunwayItem | null => {
            const matchedProduct =
              products.find(
                (p) =>
                  (rawItem.productId &&
                    (p.id === rawItem.productId || p.slug === rawItem.productId)) ||
                  (rawItem.productSlug && p.slug === rawItem.productSlug)
              ) || null;

            if (!matchedProduct) {
              return null;
            }

            const derivedSizes =
              matchedProduct.sizes.length > 0
                ? matchedProduct.sizes
                : (matchedProduct.variants || [])
                    .map((v) => v.optionName)
                    .filter(Boolean);

            return {
              id: rawItem.id || `item-${lIdx}-${iIdx}`,
              slotLabel:
                rawItem.slotLabel || matchedProduct.category || "Piece",
              pinX: Number.isFinite(rawItem.pinX) ? rawItem.pinX : 48,
              pinY: Number.isFinite(rawItem.pinY)
                ? rawItem.pinY
                : 30 + iIdx * 28,
              tag: rawItem.tag || (matchedProduct.isNew ? "New" : ""),
              productId: matchedProduct.id,
              slug: matchedProduct.slug,
              title: matchedProduct.name,
              subtitle:
                matchedProduct.brandName ||
                matchedProduct.category ||
                rawItem.slotLabel,
              price: matchedProduct.price,
              image: matchedProduct.images[0] || "/images/banners/banner-1.png",
              sizes: derivedSizes.length > 0 ? derivedSizes : ["Standard"],
              colors:
                matchedProduct.colors.length > 0
                  ? matchedProduct.colors
                  : [{ name: "Default", hex: "#151413" }],
              stock: matchedProduct.stock,
            };
          })
          .filter((it): it is ResolvedRunwayItem => it !== null);

        return {
          id: look.id || `look-${lIdx}`,
          name: look.name || `Look ${lIdx + 1}`,
          modelImage: look.modelImage,
          modelImageAlt: look.modelImageAlt || look.name || `Look ${lIdx + 1}`,
          bundleDiscountPercent:
            typeof look.bundleDiscountPercent === "number"
              ? look.bundleDiscountPercent
              : 10,
          items: resolvedItems,
        };
      })
      .filter((look) => look.items.length > 0);

    return {
      title: cmsRunway?.title || "Try the Look.",
      subtitle:
        cmsRunway?.subtitle ||
        "Styled head to toe with real catalog pieces. Drag to orbit or tap a pin to shop.",
      autoplay: cmsRunway?.autoplay !== false,
      autoplaySpeed: Number(cmsRunway?.autoplaySpeed) || 5000,
      accentColor: cmsRunway?.accentColor || "#3b0305",
      looks: resolvedLooks,
    };
  }, [cmsRunway, products]);

  const looks = resolvedConfig.looks;
  const nLooks = looks.length;
  const nBodies = useMemo(
    () => (nLooks > 0 ? nLooks * Math.max(2, Math.ceil(8 / nLooks)) : 0),
    [nLooks]
  );

  // Interactive UI states
  const [activeIndex, setActiveIndex] = useState(0);
  const [isStill, setIsStill] = useState(false);
  const [isZoomed, setIsZoomed] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [isSweep, setIsSweep] = useState(false);
  const [isPlaying, setIsPlaying] = useState(resolvedConfig.autoplay);
  const [engaged, setEngaged] = useState(false);
  const [hotPin, setHotPin] = useState<number | null>(null);
  const [isMobileView, setIsMobileView] = useState(false);

  // Picker, selected options, added state & toast
  const [openPickers, setOpenPickers] = useState<Record<string, boolean>>({});
  const [mobileSheetItemKey, setMobileSheetItemKey] = useState<string | null>(
    null
  );
  const [selectedSizes, setSelectedSizes] = useState<Record<string, string>>(
    {}
  );
  const [selectedColors, setSelectedColors] = useState<Record<string, string>>(
    {}
  );
  const [touchedItems, setTouchedItems] = useState<Record<string, boolean>>({});
  const [addedItems, setAddedItems] = useState<Record<string, boolean>>({});
  const [panelMsg, setPanelMsg] = useState<string>("");
  const [toastMsg, setToastMsg] = useState<string>("");

  // DOM & physics refs
  const rootRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const cursorRef = useRef<HTMLSpanElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const bodyElsRef = useRef<(HTMLDivElement | null)[]>([]);
  const bodiesRef = useRef<PhysicsBody[]>([]);

  const targetRef = useRef(0);
  const curRef = useRef(-1.05);
  const velRef = useRef(0);
  const activeIdxRef = useRef(0);
  const stillRef = useRef(false);
  const draggingRef = useRef(false);
  const engagedRef = useRef(false);
  const panelHoverRef = useRef(false);
  const zoomedRef = useRef(false);
  const modeRef = useRef<"ring" | "classic">("ring");
  const stageSizeRef = useRef({ w: 0, h: 0, unit: 300, modelW: 315 });
  const rafRef = useRef<number>(0);
  const lastTsRef = useRef<number>(0);
  const suppressClickUntilRef = useRef(0);
  const wheelAccRef = useRef(0);
  const wheelLockUntilRef = useRef(0);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
  }, []);

  useEffect(() => {
    if (!toastMsg) return;
    const t = setTimeout(() => setToastMsg(""), 3000);
    return () => clearTimeout(t);
  }, [toastMsg]);

  useEffect(() => {
    engagedRef.current = engaged;
  }, [engaged]);

  useEffect(() => {
    zoomedRef.current = isZoomed;
  }, [isZoomed]);

  // Initialize / re-sync physics bodies when nBodies changes
  useEffect(() => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
    }
    bodiesRef.current = Array.from({ length: nBodies }, (_, a) => ({
      index: a,
      look: a % Math.max(1, nLooks),
      x: wrapMod(a, Math.max(1, nBodies)),
      g: wrapMod(a, Math.max(1, nBodies)),
      v: 0,
      goal: wrapMod(a, Math.max(1, nBodies)),
      from: 0,
      trip: false,
      w: 315,
      opacity: -1,
      blur: -1,
      vis: false,
      pe: false,
    }));
    activeIdxRef.current = 0;
    targetRef.current = 0;
    curRef.current = -1.05;
    velRef.current = 0;
    stillRef.current = false;
  }, [nBodies, nLooks]);

  const putBody = useCallback(
    (
      b: PhysicsBody,
      x: number,
      bottom: number,
      scale: number,
      opacity: number,
      blur: number,
      z: number
    ) => {
      const el = bodyElsRef.current[b.index];
      if (!el) return;
      const W = stageSizeRef.current.w;
      const wVal = el.offsetWidth || stageSizeRef.current.modelW;
      const halfW = (wVal * scale) / 2;
      let op = opacity;
      if (x + halfW < -4 || x - halfW > W + 4) {
        op = 0;
      }

      el.style.transform = `translate3d(${x.toFixed(2)}px,${(-bottom).toFixed(2)}px,0) translateX(-50%) scale(${scale.toFixed(4)})`;

      const opRounded = Math.round(op * 1000) / 1000;
      if (b.opacity !== opRounded) {
        b.opacity = opRounded;
        el.style.opacity = String(opRounded);
      }
      el.style.zIndex = String(z);

      const vis = opRounded >= 0.01;
      if (b.vis !== vis) {
        b.vis = vis;
        el.style.visibility = vis ? "visible" : "hidden";
      }

      const pe = opRounded >= 0.5;
      if (b.pe !== pe) {
        b.pe = pe;
        el.style.pointerEvents = pe ? "auto" : "none";
      }

      const br = blur <= 0.05 ? 0 : Math.round(blur * 10) / 10;
      if (b.blur !== br) {
        b.blur = br;
        el.style.filter = br === 0 ? "" : `blur(${br}px)`;
      }
    },
    []
  );

  const renderAllBodies = useCallback(() => {
    const { w: W, h: H } = stageSizeRef.current;
    if (!W || !H || nBodies === 0) return;

    const bodies = bodiesRef.current;
    const isPhone = W <= 749;
    const mode = modeRef.current;

    if (mode === "ring") {
      const cx = 0.5 * W;
      const R = (isPhone ? 0.72 : 0.62) * W;
      const P = (isPhone ? 1.9 : 1.65) * W;
      const floor = H - 34;
      const horizon = 0.36 * H;
      const step = (2 * Math.PI) / nBodies;
      const fs = 1.08;

      for (const b of bodies) {
        let phi = ((b.index - curRef.current) * step) % (2 * Math.PI);
        if (phi > Math.PI) phi -= 2 * Math.PI;
        if (phi <= -Math.PI) phi += 2 * Math.PI;

        const zDepth = R * (1 - Math.cos(phi));
        const persp = P / (P + zDepth);
        const sl = Math.abs(phi) / step;
        const scale = persp * (1 + (fs - 1) * clamp(1 - sl, 0, 1));
        const x = cx + R * Math.sin(phi) * persp;
        const feet = horizon + (floor - horizon) * persp;
        const bottom = H - feet;
        const blurVal =
          sl <= 1 ? 1.8 * sl : Math.min(1.8 + (sl - 1) * 2, 6.5);
        let op = clamp((Math.cos(phi) + 0.55) / 0.3, 0, 1);
        if (stillRef.current && sl < 0.02) op = 0;
        const zIndex = Math.round(scale * 1000);

        putBody(b, x, bottom, scale, op, blurVal, zIndex);
      }
    } else {
      const ax = 0.3;
      const ay = 22;
      const sx = 0.32;
      const sy = 22;
      const sr = 0.76;
      const ex = 0.55;
      const d = 4;

      for (const b of bodies) {
        let k = b.x;
        let e = -1;

        if (b.trip) {
          const span = b.goal - b.from;
          const u =
            Math.abs(span) > 0.0001
              ? Math.abs(b.x - b.from) / Math.abs(span)
              : 1;
          if (span > 0) {
            if (u < 0.5) e = 2 * u * 1.4;
            else k = b.goal + 2 * (1 - u);
          } else {
            if (u < 0.5) k = b.from + 2 * u;
            else e = 2 * (1 - u) * 1.4;
          }
        } else if (k < 0) {
          e = Math.min(-k, 1.4);
        }

        if (e >= 0) {
          const x = W * (ax - ex * e);
          const bottom = ay - 22 * e;
          const scale = 1 + 0.14 * e;
          const op = Math.max(0, 1 - 1.05 * e);
          const blurVal = 4 * Math.min(e, 1);
          putBody(b, x, bottom, scale, op, blurVal, 1100);
        } else {
          const x = W * (ax + sx * k);
          const bottom = ay + sy * k;
          const scale = Math.pow(sr, k);
          let op =
            k <= d - 1 ? 1 - 0.13 * k : Math.max(0, 0.61 * (4 - k));
          if (stillRef.current && Math.abs(k) < 0.02) op = 0;
          const blurVal = Math.min(0.9 * k, 3.2);
          const zIndex = 1000 - Math.round(10 * k);
          putBody(b, x, bottom, scale, op, blurVal, zIndex);
        }
      }
    }
  }, [nBodies, putBody]);

  const kickLoop = useCallback(() => {
    if (rafRef.current) return;
    lastTsRef.current = 0;

    const K = 95;
    const C = 2 * Math.sqrt(K);
    const lag = 0.04;

    const stepLoop = (ts: number) => {
      rafRef.current = 0;
      let dt = 1 / 60;
      if (lastTsRef.current > 0) {
        dt = Math.min(0.034, (ts - lastTsRef.current) / 1000);
      }
      lastTsRef.current = ts;

      let moving = draggingRef.current;

      if (modeRef.current === "ring") {
        const sub = 3;
        const h = dt / sub;
        for (let s = 0; s < sub; s++) {
          const acc = -K * (curRef.current - targetRef.current) - C * velRef.current;
          velRef.current += acc * h;
          curRef.current += velRef.current * h;
        }
        if (
          Math.abs(curRef.current - targetRef.current) <= 0.0005 &&
          Math.abs(velRef.current) <= 0.0005
        ) {
          curRef.current = targetRef.current;
          velRef.current = 0;
        } else {
          moving = true;
        }
      } else {
        const N = nBodies;
        for (const b of bodiesRef.current) {
          const newGoal = wrapMod(b.index - targetRef.current, N);
          if (Math.abs(newGoal - b.goal) > N / 2) {
            b.from = b.x;
            b.trip = true;
          }
          b.goal = newGoal;

          const tau = draggingRef.current
            ? 0.016
            : b.trip
              ? 0.1
              : 0.03 + lag * Math.min(b.goal, 4);
          const alpha = 1 - Math.exp(-dt / tau);
          b.g += (b.goal - b.g) * alpha;

          const sub = 3;
          const h = dt / sub;
          for (let s = 0; s < sub; s++) {
            const acc = -K * (b.x - b.g) - C * b.v;
            b.v += acc * h;
            b.x += b.v * h;
          }

          if (b.trip && Math.abs(b.x - b.goal) < 0.02) {
            b.trip = false;
          }

          if (
            Math.abs(b.x - b.goal) <= 0.0006 &&
            Math.abs(b.v) <= 0.0006 &&
            Math.abs(b.g - b.goal) <= 0.0006
          ) {
            b.x = b.goal;
            b.g = b.goal;
            b.v = 0;
            b.trip = false;
          } else {
            moving = true;
          }
        }
      }

      if (moving) {
        if (stillRef.current) {
          stillRef.current = false;
          setIsStill(false);
        }
        renderAllBodies();
        rafRef.current = requestAnimationFrame(stepLoop);
      } else {
        if (!stillRef.current) {
          stillRef.current = true;
          setIsStill(true);
        }
        renderAllBodies();
      }
    };

    rafRef.current = requestAnimationFrame(stepLoop);
  }, [nBodies, renderAllBodies]);

  // Measure stage dimensions cleanly
  const measureStage = useCallback(() => {
    const stage = stageRef.current;
    const root = rootRef.current;
    if (!stage || !root) return;

    const w = window.innerWidth;
    const isPhone = w <= 749;
    setIsMobileView(isPhone);
    modeRef.current = isPhone ? "classic" : "ring";

    const rect = stage.getBoundingClientRect();
    const W = rect.width;
    const H = rect.height;
    if (!W || !H) return;

    const fs = modeRef.current === "ring" ? 1.08 : 1;
    root.style.setProperty("--rw-fs", String(fs));

    const modelH =
      modeRef.current === "ring"
        ? Math.max(200, Math.round((H - 34 - 18) / 1.08))
        : Math.max(200, Math.round(H - (isPhone ? 24 : 36) - 18));

    stage.style.setProperty("--rw-model-h", `${modelH}px`);
    const hx = modeRef.current === "ring" ? 0.5 * W : 0.3 * W;
    const hy = modeRef.current === "ring" ? 34 : isPhone ? 22 : 36;
    stage.style.setProperty("--rw-hx", `${hx}px`);
    stage.style.setProperty("--rw-hy", `${hy}px`);

    const unit =
      modeRef.current === "ring"
        ? Math.max(isPhone ? 90 : 120, 0.3 * W)
        : Math.max(90, W * 0.32 * 1.6);

    stageSizeRef.current = {
      w: W,
      h: H,
      unit,
      modelW: Math.round(modelH * 0.5625),
    };

    renderAllBodies();
  }, [renderAllBodies]);

  useEffect(() => {
    measureStage();
    kickLoop();

    const onResize = () => {
      measureStage();
      kickLoop();
    };
    const onVisibilityChange = () => {
      if (!document.hidden) {
        lastTsRef.current = 0;
        measureStage();
        kickLoop();
      }
    };
    window.addEventListener("resize", onResize);
    document.addEventListener("visibilitychange", onVisibilityChange);

    const ro =
      typeof ResizeObserver === "function" && stageRef.current
        ? new ResizeObserver(() => {
            measureStage();
            kickLoop();
          })
        : null;
    if (ro && stageRef.current) ro.observe(stageRef.current);

    return () => {
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = 0;
      }
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      if (ro) ro.disconnect();
    };
  }, [measureStage, kickLoop]);

  const moveTo = useCallback(
    (newTarget: number) => {
      if (nLooks === 0) return;
      targetRef.current = newTarget;
      const nextIdx = wrapMod(Math.round(newTarget), nLooks);
      activeIdxRef.current = nextIdx;
      setActiveIndex(nextIdx);
      setIsZoomed(false);
      setMobileSheetItemKey(null);
      setHotPin(null);
      setPanelMsg("");
      stillRef.current = false;
      setIsStill(false);
      renderAllBodies();

      setIsSweep(false);
      requestAnimationFrame(() => setIsSweep(true));

      kickLoop();
    },
    [nLooks, kickLoop, renderAllBodies]
  );

  const handleNext = useCallback(() => {
    moveTo(Math.round(targetRef.current) + 1);
  }, [moveTo]);

  const handlePrev = useCallback(() => {
    moveTo(Math.round(targetRef.current) - 1);
  }, [moveTo]);

  const handleGoLook = useCallback(
    (lookIdx: number) => {
      let d = wrapMod(lookIdx - activeIdxRef.current, nLooks);
      if (d > nLooks / 2) d -= nLooks;
      moveTo(Math.round(targetRef.current) + d);
    },
    [moveTo, nLooks]
  );

  // Autoplay loop
  useEffect(() => {
    if (!isPlaying || nLooks <= 1) return;
    const t = setInterval(() => {
      if (
        !draggingRef.current &&
        !document.hidden &&
        !panelHoverRef.current &&
        !zoomedRef.current &&
        !engagedRef.current
      ) {
        moveTo(Math.round(targetRef.current) + 1);
      }
    }, resolvedConfig.autoplaySpeed);
    return () => clearInterval(t);
  }, [isPlaying, nLooks, resolvedConfig.autoplaySpeed, moveTo]);

  // Escape to close lightbox or mobile sheet
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (mobileSheetItemKey) setMobileSheetItemKey(null);
        else if (isZoomed) setIsZoomed(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileSheetItemKey, isZoomed]);

  // Fine-pointer custom circular cursor
  useEffect(() => {
    const stage = stageRef.current;
    const cursor = cursorRef.current;
    if (!stage || !cursor) return;
    const isFine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    if (!isFine) return;

    rootRef.current?.classList.add("rw--cursor");
    let cx = 0;
    let cy = 0;
    let tx = 0;
    let ty = 0;
    let active = false;
    let cRaf = 0;

    const tick = () => {
      cRaf = 0;
      cx += (tx - cx) * 0.18;
      cy += (ty - cy) * 0.18;
      cursor.style.transform = `translate3d(${cx.toFixed(1)}px,${cy.toFixed(1)}px,0)`;
      if (Math.hypot(tx - cx, ty - cy) > 0.2) {
        cRaf = requestAnimationFrame(tick);
      }
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const r = stage.getBoundingClientRect();
      tx = e.clientX - r.left;
      ty = e.clientY - r.top;
      if (!active) {
        active = true;
        cx = tx;
        cy = ty;
        cursor.style.transform = `translate3d(${cx.toFixed(1)}px,${cy.toFixed(1)}px,0)`;
        cursor.classList.add("is-on");
      } else if (!cRaf) {
        cRaf = requestAnimationFrame(tick);
      }

      const targetEl = e.target as HTMLElement | null;
      if (draggingRef.current) {
        cursor.classList.remove("is-view", "is-link");
      } else {
        const overLink = targetEl?.closest(".rw__pin, .rw__hit");
        const overZoom = !overLink && targetEl?.closest("[data-rw-zoom]");
        cursor.classList.toggle("is-link", Boolean(overLink));
        cursor.classList.toggle("is-view", Boolean(overZoom));
      }
    };

    const onLeave = () => {
      active = false;
      cursor.classList.remove("is-on", "is-link", "is-view");
    };

    stage.addEventListener("pointermove", onMove);
    stage.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(cRaf);
      stage.removeEventListener("pointermove", onMove);
      stage.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  // Pointer drag-to-orbit on stage
  const dragStateRef = useRef({
    down: false,
    startX: 0,
    startY: 0,
    baseTarget: 0,
    samples: [] as { x: number; time: number }[],
  });

  const handleStagePointerDown = (e: React.PointerEvent) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    dragStateRef.current = {
      down: true,
      startX: e.clientX,
      startY: e.clientY,
      baseTarget: targetRef.current,
      samples: [{ x: e.clientX, time: performance.now() }],
    };
    draggingRef.current = false;
  };

  const endDrag = useCallback(() => {
    const ds = dragStateRef.current;
    if (!ds.down && !draggingRef.current) return;
    ds.down = false;
    if (!draggingRef.current) return;
    draggingRef.current = false;
    setIsDragging(false);
    suppressClickUntilRef.current = performance.now() + 60;

    const samples = ds.samples;
    const last = samples[samples.length - 1] || {
      x: ds.startX,
      time: performance.now(),
    };
    const first = samples[0] || last;
    const elapsed = Math.max(1, last.time - first.time);
    const vx = (last.x - first.x) / elapsed;
    const dx = last.x - ds.startX;
    const from = Math.round(ds.baseTarget);
    const unit = stageSizeRef.current.unit || 300;

    if (window.innerWidth <= 749) {
      if (Math.abs(dx) > 30 || Math.abs(vx) > 0.3) {
        moveTo(from + (dx > 0 ? -1 : 1));
      } else {
        moveTo(from);
      }
    } else {
      let dest = Math.round(targetRef.current - (vx * 160) / unit);
      if (dest === from && Math.abs(vx) > 0.3) {
        dest = from + (vx > 0 ? -1 : 1);
      }
      dest = clamp(dest, from - 2, from + 2);
      moveTo(dest);
    }
  }, [moveTo]);

  const handleStagePointerMove = (e: React.PointerEvent) => {
    const ds = dragStateRef.current;
    if (!ds.down) return;
    if (e.pointerType === "mouse" && (e.buttons & 1) === 0) {
      endDrag();
      return;
    }
    const dx = e.clientX - ds.startX;
    const dy = e.clientY - ds.startY;

    if (!draggingRef.current) {
      if (Math.abs(dy) > 10 && Math.abs(dy) >= Math.abs(dx)) {
        ds.down = false;
        return;
      }
      if (Math.abs(dx) > 8 && Math.abs(dx) > 1.2 * Math.abs(dy)) {
        draggingRef.current = true;
        setIsDragging(true);
        setEngaged(true);
        setIsPlaying(false);
        try {
          stageRef.current?.setPointerCapture(e.pointerId);
        } catch {}
        stillRef.current = false;
        setIsStill(false);
      } else {
        return;
      }
    }

    ds.samples.push({ x: e.clientX, time: performance.now() });
    if (ds.samples.length > 6) ds.samples.shift();
    targetRef.current = ds.baseTarget - dx / (stageSizeRef.current.unit || 300);
    kickLoop();
  };

  const handleStageWheel = (e: React.WheelEvent) => {
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) {
      if (performance.now() < wheelLockUntilRef.current) return;
      wheelAccRef.current += e.deltaX;
      if (Math.abs(wheelAccRef.current) > 45) {
        if (wheelAccRef.current > 0) handleNext();
        else handlePrev();
        wheelAccRef.current = 0;
        wheelLockUntilRef.current = performance.now() + 520;
      }
    }
  };

  // Pin <-> Card highlight
  const handleSelectPin = (pinNumber: number) => {
    setEngaged(true);
    setIsPlaying(false);
    setHotPin(pinNumber);
    const listEl = listRef.current;
    if (!listEl) return;
    const cardEl = listEl.querySelector(
      `[data-rw-card="${pinNumber}"]`
    ) as HTMLElement | null;
    if (!cardEl) return;
    if (listEl.scrollWidth > listEl.clientWidth + 2) {
      const cr = cardEl.getBoundingClientRect();
      const lr = listEl.getBoundingClientRect();
      listEl.scrollBy({ left: cr.left - lr.left - 20, behavior: "smooth" });
    } else if (listEl.scrollHeight > listEl.clientHeight + 2) {
      listEl.scrollTo({
        top: cardEl.offsetTop - listEl.offsetTop - 12,
        behavior: "smooth",
      });
    }
  };

  const activeLook = looks[activeIndex] || looks[0];
  if (!activeLook) return null;

  const getItemKey = (item: ResolvedRunwayItem) => `${activeLook.id}:${item.id}`;

  const getSelectedSize = (item: ResolvedRunwayItem) => {
    const key = getItemKey(item);
    return selectedSizes[key] || item.sizes[0] || "Standard";
  };

  const getSelectedColor = (item: ResolvedRunwayItem) => {
    const key = getItemKey(item);
    return selectedColors[key] || item.colors[0]?.name || "Default";
  };

  const scrollCardIntoPanelView = (pinNumber: number) => {
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        const listEl = listRef.current;
        if (!listEl) return;
        const cardEl = listEl.querySelector(
          `[data-rw-card="${pinNumber}"]`
        ) as HTMLElement | null;
        if (!cardEl) return;

        if (listEl.scrollWidth > listEl.clientWidth + 2) {
          const cr = cardEl.getBoundingClientRect();
          const lr = listEl.getBoundingClientRect();
          listEl.scrollBy({
            left: cr.left - lr.left - 20,
            behavior: "smooth",
          });
        } else if (listEl.scrollHeight > listEl.clientHeight + 2) {
          const cardTop = cardEl.offsetTop - listEl.offsetTop;
          const cardBottom = cardTop + cardEl.offsetHeight;
          const viewTop = listEl.scrollTop;
          const viewBottom = viewTop + listEl.clientHeight;
          if (cardBottom > viewBottom) {
            listEl.scrollTo({
              top: cardBottom - listEl.clientHeight + 18,
              behavior: "smooth",
            });
          } else if (cardTop < viewTop) {
            listEl.scrollTo({
              top: Math.max(0, cardTop - 8),
              behavior: "smooth",
            });
          }
        }
      });
    });
  };

  const handleTogglePicker = (item: ResolvedRunwayItem, pinNumber: number) => {
    setEngaged(true);
    setIsPlaying(false);
    const key = getItemKey(item);
    if (addedItems[key]) return;
    setPanelMsg("");

    if (isMobileView) {
      setMobileSheetItemKey((prev) => (prev === key ? null : key));
    } else {
      const willOpen = !openPickers[key];
      setOpenPickers((prev) => ({ ...prev, [key]: !prev[key] }));
      if (willOpen) {
        scrollCardIntoPanelView(pinNumber);
      }
    }
  };

  const handleAddSinglePiece = (item: ResolvedRunwayItem) => {
    const key = getItemKey(item);
    if (addedItems[key] || item.stock <= 0) return;

    const chosenSize = getSelectedSize(item);
    const chosenColor = getSelectedColor(item);

    addItem(
      {
        productId: item.productId,
        slug: item.slug || item.productId,
        name: item.title,
        price: item.price,
        image: item.image,
        size: chosenSize,
        color: chosenColor,
        quantity: 1,
        maxStock: Math.max(1, item.stock),
      },
      { openDrawer: false }
    );

    setTouchedItems((prev) => ({ ...prev, [key]: true }));
    setAddedItems((prev) => ({ ...prev, [key]: true }));
    setOpenPickers((prev) => ({ ...prev, [key]: false }));
    if (mobileSheetItemKey === key) setMobileSheetItemKey(null);
    setPanelMsg("");
    showToast(`${item.title} (${chosenSize}) added to cart`);
  };

  const isLookComplete =
    activeLook.items.length > 0 &&
    activeLook.items.every((it) => addedItems[getItemKey(it)]);

  const handleAddFullLook = () => {
    setEngaged(true);
    setIsPlaying(false);
    setPanelMsg("");

    if (isLookComplete) {
      openCart();
      return;
    }

    const remaining = activeLook.items.filter(
      (it) => !addedItems[getItemKey(it)] && it.stock > 0
    );

    const readyToAdd: ResolvedRunwayItem[] = [];
    const needsSizePick: ResolvedRunwayItem[] = [];

    for (const item of remaining) {
      const key = getItemKey(item);
      const needsExplicitSize =
        item.sizes.length > 1 && !touchedItems[key];
      if (needsExplicitSize) {
        needsSizePick.push(item);
      } else {
        readyToAdd.push(item);
      }
    }

    if (readyToAdd.length > 0) {
      for (const item of readyToAdd) {
        const key = getItemKey(item);
        addItem(
          {
            productId: item.productId,
            slug: item.slug || item.productId,
            name: item.title,
            price: item.price,
            image: item.image,
            size: getSelectedSize(item),
            color: getSelectedColor(item),
            quantity: 1,
            maxStock: Math.max(1, item.stock),
          },
          { openDrawer: false }
        );
        setAddedItems((prev) => ({ ...prev, [key]: true }));
      }
      showToast(
        readyToAdd.length > 1
          ? "Full look pieces added to cart"
          : `${readyToAdd[0].title} added to cart`
      );
    }

    if (needsSizePick.length > 0) {
      if (isMobileView) {
        setMobileSheetItemKey(getItemKey(needsSizePick[0]));
      } else {
        const nextPickers: Record<string, boolean> = { ...openPickers };
        for (const item of needsSizePick) {
          nextPickers[getItemKey(item)] = true;
        }
        setOpenPickers(nextPickers);
        const firstPinIdx = activeLook.items.findIndex(
          (it) => it.id === needsSizePick[0].id
        );
        if (firstPinIdx >= 0) {
          scrollCardIntoPanelView(firstPinIdx + 1);
        }
      }
      setPanelMsg(
        `Pick a size for: ${needsSizePick.map((i) => i.title).join(", ")}`
      );
    }
  };

  const lookSubtotal = activeLook.items.reduce((s, it) => s + it.price, 0);
  const discountRate = clamp(activeLook.bundleDiscountPercent, 0, 80);
  const lookBundlePrice = Math.round(lookSubtotal * (1 - discountRate / 100));

  const mobileSheetItem = mobileSheetItemKey
    ? activeLook.items.find((it) => getItemKey(it) === mobileSheetItemKey) || null
    : null;

  return (
    <section
      ref={rootRef}
      aria-label="Try the Look Runway Hero"
      className={`rw rw--js is-revealed ${isStill ? "rw--still" : ""} ${
        isDragging ? "is-dragging" : ""
      } ${isZoomed ? "rw--zoom" : ""} ${isPlaying ? "is-playing" : ""}`}
      style={
        {
          "--rw-c-accent": resolvedConfig.accentColor || "#3b0305",
          "--rw-c-btn-bg": resolvedConfig.accentColor || "#3b0305",
          "--rw-c-btn-fg": "#ffffff",
          "--rw-speed": `${resolvedConfig.autoplaySpeed}ms`,
          "--rw-progress": ((activeIndex + 1) / Math.max(1, nLooks)).toFixed(3),
        } as React.CSSProperties
      }
    >
      <div className="rw__sticky">
        <div className="rw__grid">
          {/* LEFT: 3D Runway Carousel Stage */}
          <div className="rw__left">
            <div className="rw__head">
              <div className="rw__intro">
                <h1 className="rw__title">{resolvedConfig.title}</h1>
                <p className="rw__sub">{resolvedConfig.subtitle}</p>
              </div>
              <span className="rw__sr" aria-live="polite" aria-atomic="true">
                {`Look ${activeIndex + 1}: ${activeLook.name}`}
              </span>
            </div>

            <div
              ref={stageRef}
              className={`rw__stage ${isSweep ? "is-sweep" : ""}`}
              tabIndex={0}
              role="region"
              aria-roledescription="carousel"
              aria-label="Try the Look — drag, swipe, or use arrow keys to change look"
              onPointerDown={handleStagePointerDown}
              onPointerMove={handleStagePointerMove}
              onPointerUp={endDrag}
              onPointerCancel={endDrag}
              onWheel={handleStageWheel}
              onKeyDown={(e) => {
                if (e.key === "ArrowRight") {
                  e.preventDefault();
                  handleNext();
                } else if (e.key === "ArrowLeft") {
                  e.preventDefault();
                  handlePrev();
                }
              }}
              onClickCapture={(e) => {
                if (performance.now() < suppressClickUntilRef.current) {
                  e.preventDefault();
                  e.stopPropagation();
                }
              }}
            >
              {/* 3D Orbiting Bodies */}
              <div className="rw__actors">
                {Array.from({ length: nBodies }).map((_, bodyIdx) => {
                  const look = looks[bodyIdx % nLooks];
                  return (
                    <div
                      key={`body-${bodyIdx}`}
                      ref={(el) => {
                        bodyElsRef.current[bodyIdx] = el;
                      }}
                      className="rw__model"
                    >
                      <span className="rw__shadow" />
                      <div
                        className="rw__figure"
                        style={{ "--rw-ar": "0.5625" } as React.CSSProperties}
                      >
                        <div className="rw__art">
                          <img
                            src={look.modelImage}
                            alt={look.modelImageAlt}
                            draggable={false}
                            className="is-decoded"
                          />
                          <button
                            type="button"
                            className="rw__hit"
                            data-rw-go={bodyIdx}
                            aria-label={`Select Look: ${look.name}`}
                            onClick={() => {
                              const activeTarget = Math.round(targetRef.current);
                              if (modeRef.current === "ring") {
                                const half = nBodies / 2;
                                let rank = (bodyIdx - activeTarget) % nBodies;
                                if (rank > half) rank -= nBodies;
                                if (rank <= -half) rank += nBodies;
                                if (rank === 0) {
                                  setEngaged(true);
                                  setIsPlaying(false);
                                  setIsZoomed(true);
                                } else {
                                  moveTo(activeTarget + rank);
                                }
                              } else {
                                const rank = wrapMod(
                                  bodyIdx - activeTarget,
                                  nBodies
                                );
                                if (rank === 0) {
                                  setIsZoomed(true);
                                } else {
                                  moveTo(activeTarget + rank);
                                }
                              }
                            }}
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Active Hero Center Overlay + Hotspot Pins */}
              <div className="rw__heroes">
                {looks.map((look, lIdx) => {
                  const isOn = lIdx === activeIndex;
                  return (
                    <div
                      key={`hero-${look.id}`}
                      className={`rw__hero ${isOn ? "is-on" : ""}`}
                      aria-hidden={!isOn}
                    >
                      <div className="rw__morph">
                        <span className="rw__shadow" />
                        <div
                          className="rw__figure"
                          style={{ "--rw-ar": "0.5625" } as React.CSSProperties}
                        >
                          <div className="rw__art">
                            <img
                              src={look.modelImage}
                              alt={look.modelImageAlt}
                              draggable={false}
                              className="is-decoded"
                            />
                            <button
                              type="button"
                              className="rw__zoom"
                              data-rw-zoom
                              tabIndex={isOn ? 0 : -1}
                              aria-label={`Zoom view look: ${look.name}`}
                              onClick={() => {
                                setEngaged(true);
                                setIsPlaying(false);
                                setIsZoomed(true);
                              }}
                            />
                            <div className="rw__pins">
                              {look.items.map((item, pIdx) => {
                                const pinNum = pIdx + 1;
                                const isHot = isOn && hotPin === pinNum;
                                return (
                                  <button
                                    key={`pin-${item.id}`}
                                    type="button"
                                    className={`rw__pin ${isHot ? "is-hot" : ""}`}
                                    data-tip={`${item.slotLabel}: ${item.title}`}
                                    style={
                                      {
                                        left: `${item.pinX}%`,
                                        top: `${item.pinY}%`,
                                        "--pi": pinNum,
                                      } as React.CSSProperties
                                    }
                                    tabIndex={isOn ? 0 : -1}
                                    aria-label={`${pinNum}: ${item.slotLabel} — ${item.title}`}
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleSelectPin(pinNum);
                                    }}
                                  >
                                    <span className="rw__pin-dot">
                                      {pinNum}
                                    </span>
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              <span className="rw__sweep" aria-hidden="true" />

              {/* Custom Fine-Pointer Circular Cursor */}
              <span ref={cursorRef} className="rw__cursor" aria-hidden="true">
                <span className="rw__cursor-in">
                  <span className="rw__cursor-label rw__cursor-drag">Drag</span>
                  <span className="rw__cursor-label rw__cursor-view">View</span>
                </span>
              </span>

              {/* Mobile Walk Progress Bar */}
              <span className="rw__walk" aria-hidden="true">
                <span className="rw__walk-line" />
              </span>
            </div>

            {/* Bottom Stage Controls & Tick Progress Bar */}
            <div className="rw__controls">
              <button
                type="button"
                className="rw__icon"
                data-rw-prev
                aria-label="Previous look"
                onClick={handlePrev}
              >
                <svg
                  width="26"
                  height="14"
                  viewBox="0 0 26 14"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M25 7H1M7 1L1 7l6 6" />
                </svg>
              </button>

              <div className="rw__ticks">
                {looks.map((look, lIdx) => {
                  const isCur = lIdx === activeIndex;
                  const isPast = lIdx < activeIndex;
                  return (
                    <button
                      key={`tick-${look.id}`}
                      type="button"
                      className={`rw__tick ${isPast ? "is-past" : ""} ${
                        isCur && isPlaying ? "is-run" : ""
                      }`}
                      aria-current={isCur ? "true" : "false"}
                      aria-label={`Look ${lIdx + 1}: ${look.name}`}
                      onClick={() => handleGoLook(lIdx)}
                    >
                      <span className="rw__tick-bar" />
                      <span className="rw__tick-label">
                        {String(lIdx + 1).padStart(2, "0")}
                        <span className="rw__tick-name">
                          &nbsp;&nbsp;{look.name}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                className={`rw__icon rw__auto ${isPlaying ? "is-playing" : ""}`}
                aria-pressed={isPlaying}
                aria-label={isPlaying ? "Pause autoplay" : "Play autoplay"}
                onClick={() => {
                  if (!isPlaying) {
                    setEngaged(false);
                    setIsPlaying(true);
                  } else {
                    setIsPlaying(false);
                  }
                }}
              >
                <svg
                  className="rw__auto-play"
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path d="M7 4.5v15l12.5-7.5z" />
                </svg>
                <svg
                  className="rw__auto-pause"
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path d="M6.5 4.5h3.5v15H6.5zM14 4.5h3.5v15H14z" />
                </svg>
              </button>

              <button
                type="button"
                className="rw__icon"
                data-rw-next
                aria-label="Next look"
                onClick={handleNext}
              >
                <svg
                  width="26"
                  height="14"
                  viewBox="0 0 26 14"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M1 7h24M19 1l6 6-6 6" />
                </svg>
              </button>
            </div>

            {/* Fullscreen Zoom Lightbox View */}
            <div
              className="rw__lb"
              role="region"
              aria-label={`View look: ${activeLook.name}`}
              aria-hidden={!isZoomed}
              onClick={(e) => {
                if (!(e.target as HTMLElement).closest(".rw__lb-model")) {
                  setIsZoomed(false);
                }
              }}
            >
              <div className="rw__lb-stage">
                {isZoomed && (
                  <div
                    className="rw__lb-model"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div
                      className="rw__figure"
                      style={
                        {
                          "--rw-model-h": "min(76vh, 660px)",
                          "--rw-ar": "0.5625",
                        } as React.CSSProperties
                      }
                    >
                      <div className="rw__art">
                        <img
                          src={activeLook.modelImage}
                          alt={activeLook.modelImageAlt}
                          className="is-decoded"
                        />
                        <div className="rw__pins">
                          {activeLook.items.map((item, pIdx) => {
                            const pinNum = pIdx + 1;
                            return (
                              <button
                                key={`lb-pin-${item.id}`}
                                type="button"
                                className={`rw__pin ${
                                  hotPin === pinNum ? "is-hot" : ""
                                }`}
                                data-tip={`${item.slotLabel}: ${item.title}`}
                                style={
                                  {
                                    left: `${item.pinX}%`,
                                    top: `${item.pinY}%`,
                                    "--pi": pinNum,
                                  } as React.CSSProperties
                                }
                                onClick={() => handleSelectPin(pinNum)}
                              >
                                <span className="rw__pin-dot">{pinNum}</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div className="rw__lb-top">
                <p className="rw__lb-cap">
                  <span className="rw__lb-kicker">
                    Look {String(activeIndex + 1).padStart(2, "0")}
                  </span>
                  <span className="rw__lb-name">{activeLook.name}</span>
                </p>
                <button
                  type="button"
                  className="rw__lb-close"
                  aria-label="Close zoom view"
                  onClick={() => setIsZoomed(false)}
                >
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    aria-hidden="true"
                  >
                    <path d="M5 5l14 14M19 5L5 19" />
                  </svg>
                </button>
              </div>
              <p className="rw__lb-hint">Tap a dot to shop the piece</p>
            </div>
          </div>

          {/* RIGHT: In This Look Panel */}
          <aside
            className="rw__panel has-rule"
            onPointerEnter={(e) => {
              if (e.pointerType === "mouse") panelHoverRef.current = true;
            }}
            onPointerLeave={(e) => {
              if (e.pointerType === "mouse") {
                panelHoverRef.current = false;
                setHotPin(null);
              }
            }}
          >
            <div className="rw__panel-inner">
              <div className="rw__panel-head">
                <h2 className="rw__panel-title">In this look</h2>
                <span key={activeLook.id} className="rw__label is-swap">
                  {activeLook.items.length}{" "}
                  {activeLook.items.length === 1 ? "piece" : "pieces"}
                </span>
              </div>

              <div
                key={activeLook.id}
                className={`rw__look-panel is-in ${
                  isLookComplete ? "is-complete" : ""
                }`}
              >
                <div className="rw__mhead">
                  <span className="rw__mhead-title">{activeLook.name}</span>
                  <span className="rw__label">
                    {activeLook.items.length}{" "}
                    {activeLook.items.length === 1 ? "piece" : "pieces"}
                  </span>
                </div>

                <ul ref={listRef} className="rw__items" role="list">
                  {activeLook.items.map((item, idx) => {
                    const pinNum = idx + 1;
                    const itemKey = getItemKey(item);
                    const isPicking = Boolean(openPickers[itemKey]);
                    const isAdded = Boolean(addedItems[itemKey]);
                    const isHot = hotPin === pinNum;
                    const chosenSize = getSelectedSize(item);
                    const chosenColor = getSelectedColor(item);
                    const productHref = `/products/${item.slug}`;

                    return (
                      <li
                        key={itemKey}
                        className={`rw__item ${isHot ? "is-hot" : ""} ${
                          isPicking ? "is-picking" : ""
                        } ${isAdded ? "is-added" : ""}`}
                        data-rw-card={pinNum}
                        style={{ "--i": pinNum } as React.CSSProperties}
                        onMouseEnter={() => setHotPin(pinNum)}
                        onMouseLeave={() =>
                          setHotPin((prev) => (prev === pinNum ? null : prev))
                        }
                      >
                        {item.tag && (
                          <span className="rw__tag">
                            <span className="rw__tag-text">{item.tag}</span>
                          </span>
                        )}

                        <Link
                          href={productHref}
                          className="rw__media"
                          tabIndex={-1}
                          aria-hidden="true"
                        >
                          <img src={item.image} alt="" />
                          <span className="rw__num">{pinNum}</span>
                        </Link>

                        <div className="rw__info">
                          <span className="rw__type">
                            {item.slotLabel}
                            {item.subtitle && item.subtitle !== item.slotLabel
                              ? ` · ${item.subtitle}`
                              : ""}
                          </span>
                          <Link href={productHref} className="rw__name">
                            {item.title}
                          </Link>
                          <span className="rw__price">
                            <span>{formatPrice(item.price)}</span>
                          </span>
                        </div>

                        <button
                          type="button"
                          className="rw__add"
                          aria-expanded={isPicking}
                          aria-label={
                            isAdded
                              ? `Added: ${item.title}`
                              : `Add ${item.title} to bag`
                          }
                          onClick={() => handleTogglePicker(item, pinNum)}
                        >
                          <svg
                            className="rw__add-plus"
                            width="20"
                            height="20"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.3"
                            aria-hidden="true"
                          >
                            <path d="M12 4v16M4 12h16" />
                          </svg>
                          <svg
                            className="rw__add-check"
                            width="20"
                            height="20"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.5"
                            aria-hidden="true"
                          >
                            <path d="M4.5 12.5l5 5L19.5 7" />
                          </svg>
                        </button>

                        {/* Desktop Inline Size / Color Picker */}
                        {!isMobileView && isPicking && !isAdded && (
                          <div className="rw__picker">
                            <fieldset className="rw__opt">
                              <legend className="rw__opt-name">
                                Size / Option
                              </legend>
                              <div className="rw__pills">
                                {item.sizes.map((sz) => (
                                  <label key={sz} className="rw__pill">
                                    <input
                                      type="radio"
                                      name={`rw-size-${itemKey}`}
                                      value={sz}
                                      checked={chosenSize === sz}
                                      onChange={() => {
                                        setSelectedSizes((prev) => ({
                                          ...prev,
                                          [itemKey]: sz,
                                        }));
                                        setTouchedItems((prev) => ({
                                          ...prev,
                                          [itemKey]: true,
                                        }));
                                      }}
                                    />
                                    <span className="rw__pill-label">{sz}</span>
                                  </label>
                                ))}
                              </div>
                            </fieldset>

                            {item.colors.length > 1 && (
                              <fieldset className="rw__opt">
                                <legend className="rw__opt-name">Color</legend>
                                <div className="rw__pills">
                                  {item.colors.map((c) => (
                                    <label key={c.name} className="rw__pill">
                                      <input
                                        type="radio"
                                        name={`rw-color-${itemKey}`}
                                        value={c.name}
                                        checked={chosenColor === c.name}
                                        onChange={() =>
                                          setSelectedColors((prev) => ({
                                            ...prev,
                                            [itemKey]: c.name,
                                          }))
                                        }
                                      />
                                      <span className="rw__pill-label">
                                        {c.name}
                                      </span>
                                    </label>
                                  ))}
                                </div>
                              </fieldset>
                            )}

                            <button
                              type="button"
                              className="rw__confirm"
                              disabled={item.stock <= 0}
                              onClick={() => handleAddSinglePiece(item)}
                            >
                              <span>
                                {item.stock <= 0 ? "Out of Stock" : "Add to bag"}
                              </span>
                            </button>
                          </div>
                        )}
                      </li>
                    );
                  })}
                </ul>

                {/* Bundle Footer */}
                <div className="rw__bundle has-rule">
                  {panelMsg && (
                    <p className="rw__msg" role="status" aria-live="polite">
                      {panelMsg}
                    </p>
                  )}

                  <div className="rw__bundle-row">
                    <div className="rw__bundle-copy">
                      <span className="rw__bundle-title">Complete the look</span>
                      <span className="rw__bundle-note">
                        {discountRate > 0
                          ? `Bundle all ${activeLook.items.length} & save ${discountRate}%`
                          : `Shop all ${activeLook.items.length} pieces`}
                      </span>
                    </div>
                    <div className="rw__bundle-price">
                      {discountRate > 0 && <s>{formatPrice(lookSubtotal)}</s>}
                      <strong>
                        {formatPrice(
                          discountRate > 0 ? lookBundlePrice : lookSubtotal
                        )}
                      </strong>
                    </div>
                  </div>

                  <button
                    type="button"
                    className="rw__cta"
                    onClick={handleAddFullLook}
                  >
                    <span className="rw__cta-add">Add full look to bag</span>
                    <span className="rw__cta-m">
                      Add full look —{" "}
                      {formatPrice(
                        discountRate > 0 ? lookBundlePrice : lookSubtotal
                      )}
                    </span>
                    <span className="rw__cta-done">
                      Full look in your bag — View Cart
                    </span>
                    <svg
                      className="rw__cta-arrow"
                      width="22"
                      height="12"
                      viewBox="0 0 26 14"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.4"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M1 7h24M19 1l6 6-6 6" />
                    </svg>
                  </button>

                  {Object.values(addedItems).some(Boolean) && (
                    <button
                      type="button"
                      onClick={() => router.push("/checkout")}
                      className="text-[11px] font-bold uppercase tracking-wider text-[#3b0305] hover:underline self-center cursor-pointer"
                    >
                      Proceed to Checkout →
                    </button>
                  )}
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>

      {/* Mobile Bottom Sheet Size Picker */}
      {isMobileView && mobileSheetItem && (
        <div
          className="rw-sheet-host is-open"
          role="dialog"
          aria-modal="true"
          aria-label={`Select size for ${mobileSheetItem.title}`}
        >
          <button
            type="button"
            className="rw__pick-scrim"
            aria-label="Close size picker"
            onClick={() => setMobileSheetItemKey(null)}
          />
          <div className="rw__picker">
            <div className="rw__picker-head">
              <img
                className="rw__picker-thumb"
                src={mobileSheetItem.image}
                alt={mobileSheetItem.title}
              />
              <div className="rw__picker-meta">
                <span className="rw__picker-title">
                  {mobileSheetItem.title}
                </span>
                <span className="rw__picker-price">
                  {formatPrice(mobileSheetItem.price)}
                </span>
              </div>
              <button
                type="button"
                className="rw__picker-close"
                aria-label="Close"
                onClick={() => setMobileSheetItemKey(null)}
              >
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                >
                  <path d="M5 5l14 14M19 5L5 19" />
                </svg>
              </button>
            </div>

            <fieldset className="rw__opt">
              <legend className="rw__opt-name">Size / Option</legend>
              <div className="rw__pills">
                {mobileSheetItem.sizes.map((sz) => (
                  <label key={sz} className="rw__pill">
                    <input
                      type="radio"
                      name={`rw-msize-${getItemKey(mobileSheetItem)}`}
                      value={sz}
                      checked={getSelectedSize(mobileSheetItem) === sz}
                      onChange={() => {
                        const k = getItemKey(mobileSheetItem);
                        setSelectedSizes((prev) => ({ ...prev, [k]: sz }));
                        setTouchedItems((prev) => ({ ...prev, [k]: true }));
                      }}
                    />
                    <span className="rw__pill-label">{sz}</span>
                  </label>
                ))}
              </div>
            </fieldset>

            {mobileSheetItem.colors.length > 1 && (
              <fieldset className="rw__opt">
                <legend className="rw__opt-name">Color</legend>
                <div className="rw__pills">
                  {mobileSheetItem.colors.map((c) => (
                    <label key={c.name} className="rw__pill">
                      <input
                        type="radio"
                        name={`rw-mcolor-${getItemKey(mobileSheetItem)}`}
                        value={c.name}
                        checked={getSelectedColor(mobileSheetItem) === c.name}
                        onChange={() => {
                          const k = getItemKey(mobileSheetItem);
                          setSelectedColors((prev) => ({
                            ...prev,
                            [k]: c.name,
                          }));
                        }}
                      />
                      <span className="rw__pill-label">{c.name}</span>
                    </label>
                  ))}
                </div>
              </fieldset>
            )}

            <button
              type="button"
              className="rw__confirm"
              disabled={mobileSheetItem.stock <= 0}
              onClick={() => handleAddSinglePiece(mobileSheetItem)}
            >
              <span>
                {mobileSheetItem.stock <= 0 ? "Out of Stock" : "Add to bag"}
              </span>
            </button>
          </div>
        </div>
      )}

      {toastMsg && (
        <div className="rw__toast" role="status" aria-live="polite">
          {toastMsg}
        </div>
      )}
    </section>
  );
}
