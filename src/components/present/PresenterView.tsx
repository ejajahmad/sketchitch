"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import {
  formatElapsed,
  isPresenterMessage,
  PRESENTER_CHANNEL,
  type PresenterDeck,
  type PresenterMessage,
} from "@/lib/presentation";
import { handleSlideKey } from "@/lib/slides";
import styles from "./PresenterView.module.css";

type Status = "waiting" | "live" | "ended";

/** The second window: current and next slide, speaker notes and a timer. */
export function PresenterView() {
  const [deck, setDeck] = useState<PresenterDeck | null>(null);
  const [index, setIndex] = useState(0);
  const [status, setStatus] = useState<Status>("waiting");
  const channel = useRef<BroadcastChannel | null>(null);

  useEffect(() => {
    const opened = new BroadcastChannel(PRESENTER_CHANNEL);
    channel.current = opened;
    opened.onmessage = (event) => {
      const message = event.data;
      if (!isPresenterMessage(message)) return;
      if (message.type === "deck") {
        setDeck(message.deck);
        setIndex(message.deck.index);
        setStatus("live");
      }
      if (message.type === "index") setIndex(message.index);
      if (message.type === "end") setStatus("ended");
    };
    opened.postMessage({ type: "hello" } satisfies PresenterMessage);
    return () => opened.close();
  }, []);

  const go = (next: number) => channel.current?.postMessage({ type: "go", index: next } satisfies PresenterMessage);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (!deck) return;
      const result = handleSlideKey(event.key, index, deck.slides.length);
      if (result.type !== "go") return;
      event.preventDefault();
      go(result.index);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  });

  if (!deck || status === "waiting") {
    return (
      <main className={styles.waiting}>
        <h1>Presenter view</h1>
        <p>Start presenting in the editor. This window will show your notes, a timer and the next slide.</p>
      </main>
    );
  }

  const current = deck.slides[index];
  const next = deck.slides[index + 1];

  return (
    <main className={styles.view}>
      <section className={styles.current} aria-label="Current slide">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {current && <img src={current.dataUrl} alt={current.title} />}
      </section>

      <aside className={styles.side}>
        <Timer key={deck.startedAt} startedAt={deck.startedAt} />
        <div className={styles.navigation}>
          <button onClick={() => go(index - 1)} disabled={index === 0}>
            ‹ Previous
          </button>
          <span>
            {index + 1} / {deck.slides.length}
          </span>
          <button onClick={() => go(index + 1)} disabled={!next}>
            Next ›
          </button>
        </div>
        <section className={styles.next} aria-label="Next slide">
          <h2>Next</h2>
          {next ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={next.dataUrl} alt={next.title} />
          ) : (
            <p className={styles.muted}>End of presentation</p>
          )}
        </section>
        {status === "ended" && <p className={styles.ended}>The presentation has ended.</p>}
      </aside>

      <section className={styles.notes} aria-label="Speaker notes">
        <h2>{current?.title}</h2>
        {current?.notes ? <p>{current.notes}</p> : <p className={styles.muted}>No notes for this slide.</p>}
      </section>
    </main>
  );
}

function Timer({ startedAt }: { startedAt: number }) {
  const [offset, setOffset] = useState(startedAt);
  const now = useNow();
  return (
    <div className={styles.timer}>
      <span aria-live="off">{formatElapsed(now - offset)}</span>
      <button onClick={() => setOffset(Date.now())}>Reset</button>
    </div>
  );
}

/** The current time, updated every half second. */
function useNow(): number {
  return useSyncExternalStore(subscribeToClock, () => Math.floor(Date.now() / 500) * 500, () => 0);
}

function subscribeToClock(onTick: () => void) {
  const timer = setInterval(onTick, 500);
  return () => clearInterval(timer);
}
