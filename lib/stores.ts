"use client";

import { useCallback, useSyncExternalStore } from "react";
import { sanitizeName } from "./answers";
import { EMPTY_FEEDBACK, type Feedback } from "./feedback";
import { answersFromSearchParams, answersToSearchParams } from "./share";
import { EMPTY_ANSWERS, type Answers } from "./types";

/**
 * Tiny browser stores built on useSyncExternalStore, so server-rendered HTML and the first
 * client render always agree (the server sees the empty state).
 *
 * - answers: the quiz in progress, in sessionStorage (cleared when the tab closes)
 * - saved:   saved gift ids, in localStorage (kept on this device)
 */

type Listener = () => void;

function createStore<T>(options: {
  read: () => T;
  write: (value: T) => void;
  empty: T;
  storageKey: string;
}) {
  let current: T | undefined;
  const listeners = new Set<Listener>();

  const emit = () => listeners.forEach((listener) => listener());

  const onStorage = (event: StorageEvent) => {
    if (event.key === options.storageKey) {
      current = undefined;
      emit();
    }
  };

  return {
    subscribe(listener: Listener) {
      listeners.add(listener);
      if (listeners.size === 1 && typeof window !== "undefined") window.addEventListener("storage", onStorage);
      return () => {
        listeners.delete(listener);
        if (listeners.size === 0 && typeof window !== "undefined") window.removeEventListener("storage", onStorage);
      };
    },
    getSnapshot(): T {
      if (current === undefined) {
        try {
          current = options.read();
        } catch {
          current = options.empty;
        }
      }
      return current;
    },
    getServerSnapshot(): T {
      return options.empty;
    },
    set(value: T) {
      current = value;
      try {
        options.write(value);
      } catch {
        // Storage can be full or blocked (private mode); the in-memory value still works.
      }
      emit();
    },
  };
}

/* ---------------------------------- answers --------------------------------- */

const ANSWERS_KEY = "gifter:answers:v1";

const answersStore = createStore<Answers>({
  storageKey: ANSWERS_KEY,
  empty: EMPTY_ANSWERS,
  read() {
    const raw = window.sessionStorage.getItem(ANSWERS_KEY);
    if (!raw) return EMPTY_ANSWERS;
    const stored = JSON.parse(raw) as { q?: unknown; name?: unknown };
    const { answers } = answersFromSearchParams(new URLSearchParams(typeof stored.q === "string" ? stored.q : ""));
    return { ...answers, name: sanitizeName(typeof stored.name === "string" ? stored.name : undefined) };
  },
  write(answers) {
    const q = answersToSearchParams(answers).toString();
    window.sessionStorage.setItem(ANSWERS_KEY, JSON.stringify({ q, name: answers.name ?? "" }));
  },
});

export function useAnswers(): [Answers, (next: Answers | ((previous: Answers) => Answers)) => void] {
  const answers = useSyncExternalStore(answersStore.subscribe, answersStore.getSnapshot, answersStore.getServerSnapshot);
  const setAnswers = useCallback((next: Answers | ((previous: Answers) => Answers)) => {
    const value = typeof next === "function" ? next(answersStore.getSnapshot()) : next;
    answersStore.set(value);
  }, []);
  return [answers, setAnswers];
}

export function readAnswersNow(): Answers {
  return answersStore.getSnapshot();
}

/* ----------------------------------- saved ---------------------------------- */

export type SavedEntry = { id: string; reason?: string; savedAt: number };

const SAVED_KEY = "gifter:saved:v1";
const EMPTY_SAVED: SavedEntry[] = [];

const savedStore = createStore<SavedEntry[]>({
  storageKey: SAVED_KEY,
  empty: EMPTY_SAVED,
  read() {
    const raw = window.localStorage.getItem(SAVED_KEY);
    if (!raw) return EMPTY_SAVED;
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return EMPTY_SAVED;
    return parsed
      .filter((entry): entry is SavedEntry => typeof entry?.id === "string")
      .map((entry) => ({
        id: entry.id,
        reason: typeof entry.reason === "string" ? entry.reason.slice(0, 200) : undefined,
        savedAt: typeof entry.savedAt === "number" ? entry.savedAt : 0,
      }));
  },
  write(entries) {
    window.localStorage.setItem(SAVED_KEY, JSON.stringify(entries));
  },
});

export function useSavedGifts() {
  const saved = useSyncExternalStore(savedStore.subscribe, savedStore.getSnapshot, savedStore.getServerSnapshot);

  const isSaved = useCallback((id: string) => saved.some((entry) => entry.id === id), [saved]);

  const save = useCallback((id: string, reason?: string) => {
    const current = savedStore.getSnapshot();
    if (current.some((entry) => entry.id === id)) return;
    savedStore.set([{ id, reason, savedAt: Date.now() }, ...current]);
  }, []);

  const remove = useCallback((id: string) => {
    savedStore.set(savedStore.getSnapshot().filter((entry) => entry.id !== id));
  }, []);

  const saveMany = useCallback((ids: string[]) => {
    const current = savedStore.getSnapshot();
    const known = new Set(current.map((entry) => entry.id));
    const now = Date.now();
    const added = ids.filter((id) => !known.has(id)).map((id, index) => ({ id, savedAt: now - index }));
    if (added.length) savedStore.set([...added, ...current]);
  }, []);

  const clear = useCallback(() => savedStore.set(EMPTY_SAVED), []);

  return { saved, isSaved, save, remove, saveMany, clear };
}

/** "Clear my data": removes everything Gifter has written to this browser. */
export function forgetEverything() {
  try {
    for (const storage of [window.localStorage, window.sessionStorage]) {
      const mine = Object.keys(storage).filter((key) => key.startsWith("gifter:"));
      mine.forEach((key) => storage.removeItem(key));
    }
  } catch {
    // Storage blocked: there is nothing to remove.
  }
}

/* --------------------------------- hydration -------------------------------- */

const noopSubscribe = () => () => {};

/** False on the server and during hydration, true afterwards. Avoids flashing empty states. */
export function useHydrated(): boolean {
  return useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false,
  );
}

/* --------------------------------- feedback --------------------------------- */

/**
 * "Love it" and "Not for them" on results, for one set of answers, in sessionStorage.
 * `key` is the results path of those answers (never containing a name); feedback for other
 * answers is ignored and replaced.
 */
export type StoredFeedback = Feedback & { key: string };

const FEEDBACK_KEY = "gifter:feedback:v1";
const EMPTY_STORED_FEEDBACK: StoredFeedback = { key: "", ...EMPTY_FEEDBACK };

const feedbackStore = createStore<StoredFeedback>({
  storageKey: FEEDBACK_KEY,
  empty: EMPTY_STORED_FEEDBACK,
  read() {
    const raw = window.sessionStorage.getItem(FEEDBACK_KEY);
    if (!raw) return EMPTY_STORED_FEEDBACK;
    const parsed = JSON.parse(raw) as Partial<StoredFeedback>;
    const ids = (value: unknown) =>
      Array.isArray(value) ? value.filter((id): id is string => typeof id === "string").slice(0, 200) : [];
    return { key: typeof parsed.key === "string" ? parsed.key : "", loved: ids(parsed.loved), rejected: ids(parsed.rejected) };
  },
  write(value) {
    window.sessionStorage.setItem(FEEDBACK_KEY, JSON.stringify(value));
  },
});

export function useFeedback(key: string) {
  const stored = useSyncExternalStore(feedbackStore.subscribe, feedbackStore.getSnapshot, feedbackStore.getServerSnapshot);
  const feedback: Feedback = stored.key === key ? stored : EMPTY_FEEDBACK;

  const update = useCallback(
    (change: (current: Feedback) => Feedback) => {
      const current = feedbackStore.getSnapshot();
      const base = current.key === key ? current : EMPTY_FEEDBACK;
      const next = change({ loved: base.loved, rejected: base.rejected });
      feedbackStore.set({ key, loved: next.loved, rejected: next.rejected });
    },
    [key],
  );

  const toggleLove = useCallback(
    (id: string) =>
      update(({ loved, rejected }) => ({
        loved: loved.includes(id) ? loved.filter((item) => item !== id) : [...loved, id],
        rejected: rejected.filter((item) => item !== id),
      })),
    [update],
  );
  const reject = useCallback(
    (id: string) =>
      update(({ loved, rejected }) => ({
        loved: loved.filter((item) => item !== id),
        rejected: rejected.includes(id) ? rejected : [...rejected, id],
      })),
    [update],
  );
  const restoreRejected = useCallback(() => update(({ loved }) => ({ loved, rejected: [] })), [update]);

  return { feedback, toggleLove, reject, restoreRejected };
}
