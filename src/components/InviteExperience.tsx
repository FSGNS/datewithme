"use client";

import { useState } from "react";
import { InviteForm } from "@/components/InviteForm";
import { InviteGate } from "@/components/InviteGate";

export function InviteExperience() {
  const [accepted, setAccepted] = useState(false);

  if (!accepted) {
    return <InviteGate onYes={() => setAccepted(true)} />;
  }

  return (
    <>
      <header className="mb-8 text-center animate-in">
        <h1 className="mt-3 text-3xl sm:text-4xl font-bold text-[var(--ink)] leading-tight">
          Юля, пойдём{" "}
          <span className="text-[var(--accent)]">куда-нибудь?</span>
        </h1>
        <p className="mt-4 text-[var(--ink-muted)] leading-relaxed text-balance">
          Привет! Слепил тут страничку, потому что «ну типа выйди гулять» в чате
          — это скучно. Выбери место, дату и время — или предложи своё. Я буду
          очень рад 😚
        </p>
      </header>
      <InviteForm />
    </>
  );
}