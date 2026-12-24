import { useEffect, useRef, useState } from "react";
import type { TimerStatus } from "../types/meditation";
import { formatMMSS } from "../utils/stats";

export function useCountdown(durationSeconds: number, onComplete: () => void) {
  const [remaining, setRemaining] = useState(durationSeconds);
  const [status, setStatus] = useState<TimerStatus>("idle");
  const endAtRef = useRef(0);
  const remainingMsRef = useRef(durationSeconds * 1000);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  // Uses an end timestamp so the time stays accurate even if the app is backgrounded.
  useEffect(() => {
    if (status !== "running") return;
    const id = setInterval(() => {
      const rem = Math.max(0, Math.ceil((endAtRef.current - Date.now()) / 1000));
      setRemaining(rem);
      if (rem === 0) {
        clearInterval(id);
        setStatus("done");
        onCompleteRef.current();
      }
    }, 250);
    return () => clearInterval(id);
  }, [status]);

  const start = () => {
    if (status === "done") remainingMsRef.current = durationSeconds * 1000;
    endAtRef.current = Date.now() + remainingMsRef.current;
    setRemaining(Math.ceil(remainingMsRef.current / 1000));
    setStatus("running");
  };
  const pause = () => {
    remainingMsRef.current = Math.max(0, endAtRef.current - Date.now());
    setStatus("paused");
  };
  const reset = () => {
    remainingMsRef.current = durationSeconds * 1000;
    setRemaining(durationSeconds);
    setStatus("idle");
  };
  const setDuration = (minutes: number) => {
    remainingMsRef.current = minutes * 60_000;
    setRemaining(minutes * 60);
    setStatus("idle");
  };

  return {
    status,
    remaining,
    display: formatMMSS(remaining),
    progress: durationSeconds > 0 ? 1 - remaining / durationSeconds : 0,
    start,
    pause,
    reset,
    setDuration,
  };
}
