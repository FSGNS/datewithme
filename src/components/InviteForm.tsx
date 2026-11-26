"use client";

import confetti from "canvas-confetti";
import { useState } from "react";
import { PLACES, type PlaceId } from "@/lib/places";

type Phase = "form" | "success" | "sending";

function fireConfetti() {
  const count = 120;
  const defaults = { origin: { y: 0.75 }, zIndex: 9999 };

  confetti({
    ...defaults,
    particleCount: count * 0.25,
    spread: 26,
    startVelocity: 55,
  });
  confetti({
    ...defaults,
    particleCount: count * 0.2,
    spread: 60,
  });
  confetti({
    ...defaults,
    particleCount: count * 0.35,
    spread: 100,
    decay: 0.91,
    scalar: 0.8,
  });
}

export function InviteForm() {
  const [phase, setPhase] = useState<Phase>("form");
  const [place, setPlace] = useState<PlaceId | null>(null);
  const [customPlace, setCustomPlace] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [comment, setComment] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (honeypot) return;

    if (!place) {
      setError("Выбери место — или придумай своё ✨");
      return;
    }
    if (place === "custom" && !customPlace.trim()) {
      setError("Напиши, куда тебе хочется");
      return;
    }
    if (!date || !time) {
      setError("Дата и время — чтобы Андрей не гадал на кофейной гуще");
      return;
    }

    setPhase("sending");

    try {
      const res = await fetch("/api/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          place,
          customPlace: customPlace.trim() || undefined,
          date,
          time,
          comment: comment.trim() || undefined,
        }),
      });

      const data = (await res.json()) as { ok?: boolean; error?: string };

      if (!res.ok || !data.ok) {
        if (data.error === "not_configured") {
          setError(
            "Telegram ещё не настроен (см. .env.local). Локально это нормально.",
          );
        } else {
          setError("Что-то пошло не так. Попробуй ещё раз?");
        }
        setPhase("form");
        return;
      }

      setPhase("success");
      fireConfetti();
    } catch {
      setError("Сеть капризничает. Проверь интернет и отправь снова.");
      setPhase("form");
    }
  }

  if (phase === "success") {
    return (
      <div className="invite-card text-center animate-in">
        <p className="text-5xl mb-4" aria-hidden>
          💌
        </p>
        <h2 className="text-2xl font-bold text-[var(--ink)]">Принято!</h2>
        <p className="mt-3 text-[var(--ink-muted)] leading-relaxed">
          Юля, спасибо — Андрей уже нервно обновляет Telegram.
          <br />
          (шучу… ну почти)
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="invite-card space-y-7">
      <div>
        <h2 className="text-lg font-semibold text-[var(--ink)]">
          Куда идём?
        </h2>
        <p className="mt-1 text-sm text-[var(--ink-muted)]">
          Можно выбрать один вариант — или свой в конце списка
        </p>
        <ul className="mt-4 grid gap-2 sm:grid-cols-2">
          {PLACES.map((p) => {
            const selected = place === p.id;
            return (
              <li key={p.id}>
                <button
                  type="button"
                  onClick={() => setPlace(p.id)}
                  className={`place-btn w-full text-left ${selected ? "place-btn--active" : ""}`}
                >
                  <span className="text-2xl" aria-hidden>
                    {p.emoji}
                  </span>
                  <span className="min-w-0">
                    <span className="block font-medium text-[var(--ink)]">
                      {p.label}
                    </span>
                    <span className="block text-xs text-[var(--ink-muted)]">
                      {p.tag}
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
        {place === "custom" && (
          <input
            type="text"
            value={customPlace}
            onChange={(e) => setCustomPlace(e.target.value)}
            placeholder="Например: пикник у набережной"
            className="field mt-3"
            maxLength={200}
          />
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="date" className="field-label">
            Когда? 📅
          </label>
          <input
            id="date"
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="field"
            required
          />
        </div>
        <div>
          <label htmlFor="time" className="field-label">
            Во сколько? ⏰
          </label>
          <input
            id="time"
            type="time"
            value={time}
            onChange={(e) => setTime(e.target.value)}
            className="field"
            required
          />
        </div>
      </div>

      <div>
        <label htmlFor="comment" className="field-label">
          Комментарий (необязательно) 💬
        </label>
        <textarea
          id="comment"
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="Настроение, пожелания, сплетни о котах…"
          className="field min-h-[96px] resize-y"
          maxLength={500}
        />
      </div>

      <input
        type="text"
        name="website"
        value={honeypot}
        onChange={(e) => setHoneypot(e.target.value)}
        className="sr-only"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden
      />

      {error && (
        <p className="text-sm text-[var(--danger)] font-medium" role="alert">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={phase === "sending"}
        className="submit-btn w-full"
      >
        {phase === "sending" ? "Отправляем…" : "Отправить ответ"}
      </button>
    </form>
  );
}