"use client";

import { useEffect, useEffectEvent, useRef, useState } from "react";
import { isPresenterMessage, PRESENTER_CHANNEL, type PresentedSlide, type PresenterMessage } from "@/lib/presentation";

/**
 * Keeps the presenter-view window (if open) in step with the presentation:
 * sends it the deck when either side opens and on every slide change, and
 * follows its Next/Previous buttons.
 */
export function usePresenterChannel(slides: readonly PresentedSlide[], index: number, onGo: (index: number) => void) {
  const channel = useRef<BroadcastChannel | null>(null);
  const [startedAt] = useState(() => Date.now());

  const deckMessage = useEffectEvent(
    (): PresenterMessage => ({
      type: "deck",
      deck: {
        slides: slides.map((s) => ({ dataUrl: s.image.dataUrl, title: s.title, notes: s.notes })),
        index,
        startedAt,
      },
    }),
  );
  const handleGo = useEffectEvent((next: number) => onGo(next));

  useEffect(() => {
    if (typeof BroadcastChannel === "undefined") return;
    const opened = new BroadcastChannel(PRESENTER_CHANNEL);
    channel.current = opened;
    opened.onmessage = (event) => {
      if (!isPresenterMessage(event.data)) return;
      if (event.data.type === "hello") opened.postMessage(deckMessage());
      if (event.data.type === "go") handleGo(event.data.index);
    };
    // A presenter view that's already open picks up this presentation.
    opened.postMessage(deckMessage());
    return () => {
      opened.postMessage({ type: "end" } satisfies PresenterMessage);
      opened.close();
      channel.current = null;
    };
  }, [slides]);

  useEffect(() => {
    channel.current?.postMessage({ type: "index", index } satisfies PresenterMessage);
  }, [index]);
}
