"use client";

import { useCallback, useEffect, useRef, useState } from "react";

const FLEE_RADIUS = 160;
const FLEE_STEP_MIN = 130;
const FLEE_STEP_MAX = 260;
const VIEWPORT_PAD = 10;
const NO_BTN_W = 140;
const NO_BTN_H = 58;

type Props = {
  onYes: () => void;
};

export function InviteGate({ onYes }: Props) {
  const fieldRef = useRef<HTMLDivElement>(null);
  const noRef = useRef<HTMLButtonElement>(null);
  const [isCoarse, setIsCoarse] = useState(false);
  const [noPos, setNoPos] = useState<{ left: number; top: number } | null>(
    null,
  );

  useEffect(() => {
    const coarse = window.matchMedia("(pointer: coarse)").matches;
    const narrow = window.matchMedia("(max-width: 767px)").matches;
    setIsCoarse(coarse || narrow);

    const onMq = () => {
      setIsCoarse(
        window.matchMedia("(pointer: coarse)").matches ||
          window.matchMedia("(max-width: 767px)").matches,
      );
    };
    window.matchMedia("(pointer: coarse)").addEventListener("change", onMq);
    window.matchMedia("(max-width: 767px)").addEventListener("change", onMq);
    return () => {
      window.matchMedia("(pointer: coarse)").removeEventListener("change", onMq);
      window.matchMedia("(max-width: 767px)").removeEventListener("change", onMq);
    };
  }, []);

  const clampInField = useCallback((left: number, top: number) => {
    const field = fieldRef.current;
    if (!field) return { left, top };
    const maxLeft = Math.max(0, field.clientWidth - NO_BTN_W);
    const maxTop = Math.max(0, field.clientHeight - NO_BTN_H);
    return {
      left: Math.min(maxLeft, Math.max(0, left)),
      top: Math.min(maxTop, Math.max(0, top)),
    };
  }, []);

  const clampInViewport = useCallback((left: number, top: number) => {
    const maxLeft = Math.max(
      VIEWPORT_PAD,
      window.innerWidth - NO_BTN_W - VIEWPORT_PAD,
    );
    const maxTop = Math.max(
      VIEWPORT_PAD,
      window.innerHeight - NO_BTN_H - VIEWPORT_PAD,
    );
    return {
      left: Math.min(maxLeft, Math.max(VIEWPORT_PAD, left)),
      top: Math.min(maxTop, Math.max(VIEWPORT_PAD, top)),
    };
  }, []);

  const randomPos = useCallback(() => {
    const field = fieldRef.current;
    if (!field) return { left: 0, top: 0 };
    const maxLeft = Math.max(0, field.clientWidth - NO_BTN_W);
    const maxTop = Math.max(0, field.clientHeight - NO_BTN_H);
    return {
      left: Math.random() * maxLeft,
      top: Math.random() * maxTop,
    };
  }, []);

  const readNoViewportPosition = useCallback(() => {
    if (noPos) return noPos;
    const btn = noRef.current;
    if (!btn) {
      return { left: VIEWPORT_PAD, top: VIEWPORT_PAD };
    }
    const b = btn.getBoundingClientRect();
    return { left: b.left, top: b.top };
  }, [noPos]);

  const fleeFromPoint = useCallback(
    (clientX: number, clientY: number) => {
      if (isCoarse) return;

      const pos = readNoViewportPosition();
      const btnCenterX = pos.left + NO_BTN_W / 2;
      const btnCenterY = pos.top + NO_BTN_H / 2;
      const dx = clientX - btnCenterX;
      const dy = clientY - btnCenterY;
      const dist = Math.hypot(dx, dy);

      if (dist >= FLEE_RADIUS) return;

      const urgency = 1 - dist / FLEE_RADIUS;
      const step =
        FLEE_STEP_MIN + (FLEE_STEP_MAX - FLEE_STEP_MIN) * urgency * urgency;

      const nx = dist > 0 ? -dx / dist : Math.random() - 0.5;
      const ny = dist > 0 ? -dy / dist : Math.random() - 0.5;

      const jitter = () => (Math.random() - 0.5) * 24;
      const next = clampInViewport(
        pos.left + nx * step + jitter(),
        pos.top + ny * step + jitter(),
      );
      setNoPos(next);
    },
    [clampInViewport, isCoarse, readNoViewportPosition],
  );

  useEffect(() => {
    if (isCoarse) return;

    const onMove = (e: MouseEvent) => fleeFromPoint(e.clientX, e.clientY);
    window.addEventListener("mousemove", onMove);
    return () => window.removeEventListener("mousemove", onMove);
  }, [fleeFromPoint, isCoarse]);

  useEffect(() => {
    if (!isCoarse) {
      setNoPos(null);
      return;
    }
    const id = requestAnimationFrame(() => setNoPos(randomPos()));
    return () => cancelAnimationFrame(id);
  }, [isCoarse, randomPos]);

  useEffect(() => {
    if (isCoarse || !noPos) return;

    const onResize = () => {
      setNoPos((p) => (p ? clampInViewport(p.left, p.top) : p));
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [clampInViewport, isCoarse, noPos]);

  function onNoInteract(e: React.PointerEvent | React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    if (isCoarse) {
      setNoPos(randomPos());
    }
  }

  function onNoClick(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    if (isCoarse) {
      setNoPos(randomPos());
      return;
    }
    fleeFromPoint(e.clientX, e.clientY);
  }

  const noIsFloating = isCoarse || noPos !== null;
  const noUsesViewport = !isCoarse && noPos !== null;

  return (
    <div className="mx-auto w-full max-w-xl">
      <div className="invite-card gate-card animate-in">
      <h2 className="gate-title text-center text-[var(--ink)] text-balance">
        Привет, не хочешь погулять?
      </h2>
      <p className="gate-hint mt-4 text-center text-[var(--ink-muted)]">
        {isCoarse
          ? "«Нет» тут только для галочки — оно всё равно сбежит"
          : "Подведи мышь к «Нет» — она убежит. «Да» стоит на месте и ждёт"}
      </p>

      <div
        ref={fieldRef}
        className={`gate-playfield mt-10 ${isCoarse ? "gate-playfield--mobile" : ""}`}
      >
        <button type="button" onClick={onYes} className="submit-btn gate-yes">
          Да 💗
        </button>

        <button
          ref={noRef}
          type="button"
          className={`gate-no ${noIsFloating ? "gate-no--float" : ""} ${
            noUsesViewport ? "gate-no--viewport" : ""
          }`}
          style={
            noIsFloating && noPos
              ? { left: noPos.left, top: noPos.top }
              : undefined
          }
          onPointerDown={onNoInteract}
          onClick={onNoClick}
          onMouseEnter={
            !isCoarse
              ? (e) => fleeFromPoint(e.clientX, e.clientY)
              : undefined
          }
          aria-label="Нет (но кнопка не согласна)"
        >
          Нет
        </button>
      </div>
      </div>
    </div>
  );
}