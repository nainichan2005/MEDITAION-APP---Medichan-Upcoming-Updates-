import { useCallback, useEffect, useRef, useState } from "react";
import { AppState } from "react-native";
import type { TimerStatus } from "../types/meditation";
import { formatMMSS } from "../utils/stats";

/**
 * Timestamp-backed countdown timer:
 * - Accurate even if the app is backgrounded or JS ticks slip.
 * - Only calls setState when the displayed integer second changes (4x fewer renders).
 * - Pauses interval polling while the app is not active to save CPU/battery.
 */
export function useCountdown(durationSeconds: number, onComplete: () => void) {
  const [remaining, setRemaining] = useState(durationSeconds);
  const [status, setStatus] = useState<TimerStatus>("idle");
  const [duration, setDurationState] = useState(durationSeconds);

  const endAtRef = useRef(0);
  const remainingMsRef = useRef(durationSeconds * 1000);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;
  const completedRef = useRef(false);

  const syncRemaining = useCallback(() => {
    const remMs = Math.max(0, endAtRef.current - Date.now());
    const remSec = Math.max(0, Math.ceil(remMs / 1000));
    setRemaining((prev) => (prev === remSec ? prev : remSec));

    if (remSec === 0 && !completedRef.current) {
      completedRef.current = true;
      remainingMsRef.current = 0;
      setStatus("done");
      onCompleteRef.current();
    }
    return remSec === 0;
  }, []);

  useEffect(() => {
    if (status !== "running") return;

    let id: ReturnType<typeof setInterval> | null = null;
    const stopInterval = () => {
      if (id !== null) {
        clearInterval(id);
        id = null;
      }
    };
    const startInterval = () => {
      if (id !== null) return;
      if (syncRemaining()) return;
      id = setInterval(() => {
        if (syncRemaining()) stopInterval();
      }, 250);
    };

    if (AppState.currentState !== "background" && AppState.currentState !== "inactive") {
      startInterval();
    }

    const sub = AppState.addEventListener("change", (nextState) => {
      if (nextState === "active") {
        startInterval();
      } else {
        stopInterval();
      }
    });

    return () => {
      stopInterval();
      sub.remove();
    };
  }, [status, syncRemaining]);

  const start = useCallback(() => {
    completedRef.current = false;
    if (status === "done" || remainingMsRef.current <= 0) {
      remainingMsRef.current = duration * 1000;
    }
    endAtRef.current = Date.now() + remainingMsRef.current;
    setRemaining(Math.ceil(remainingMsRef.current / 1000));
    setStatus("running");
  }, [duration, status]);

  const pause = useCallback(() => {
    remainingMsRef.current = Math.max(0, endAtRef.current - Date.now());
    setRemaining(Math.ceil(remainingMsRef.current / 1000));
    setStatus("paused");
  }, []);

  const reset = useCallback(() => {
    completedRef.current = false;
    remainingMsRef.current = duration * 1000;
    setRemaining(duration);
    setStatus("idle");
  }, [duration]);

  const setDuration = useCallback((minutes: number) => {
    const secs = Math.max(1, Math.round(minutes * 60));
    completedRef.current = false;
    remainingMsRef.current = secs * 1000;
    setDurationState(secs);
    setRemaining(secs);
    setStatus("idle");
  }, []);

  return {
    status,
    duration,
    remaining,
    display: formatMMSS(remaining),
    progress: duration > 0 ? 1 - remaining / duration : 0,
    start,
    pause,
    reset,
    setDuration,
  };
}
