"use client";

import {
  useEffect,
  useRef,
  useState,
  useCallback
} from "react";

import { createTelemetryCollector }
  from "../telemetry/collector.mjs";

import { createTelemetryClient }
  from "../realtime/telemetryClient.mjs";

const EMPTY_METRICS = {
  rageClicks: 0,
  hesitationMs: 0,
  erraticMovements: 0,
  inputErrors: 0
};

export function useTelemetry({
  enabled = false,
  intervalMs = 1000,
  onResult = null,
  onDisconnect = null,
  url = process.env.NEXT_PUBLIC_TELEMETRY_URL ||
    "ws://127.0.0.1:8000/ws/telemetry"
} = {}) {
  const collectorRef = useRef(null);
  const clientRef = useRef(null);
  const workspaceRef = useRef(null);

  const [metrics, setMetrics] = useState(EMPTY_METRICS);
  const [connection, setConnection] = useState("disconnected");
  const [serverResult, setServerResult] = useState(null);
  const [sessionId, setSessionId] = useState(null);

  useEffect(() => {
    if (!enabled) {
      setMetrics(EMPTY_METRICS);
      setConnection("disconnected");
      setServerResult(null);
      setSessionId(null);
      return;
    }

    const collector = createTelemetryCollector({
      clock: () => performance.now()
    });

    collectorRef.current = collector;

    let active = true;

    const client = createTelemetryClient({
      url,

      onStatus(status) {
        if (!active) return;

        setConnection(status);

        if (status !== "connected") {
          onDisconnect?.();
          setSessionId(null);
          setServerResult(null);
        }
      },

      onMessage(message) {
        if (!active) return;

        if (message.type === "connected") {
          setSessionId(message.sessionId);
        }

        if (message.type === "telemetry-result") {
          setServerResult(message);
          onResult?.(message);
        }
      }
    });

    clientRef.current = client;

    const workspace = workspaceRef.current;

    function isField(target) {
      return target instanceof Element &&
        target.matches(
          "input:not([type=password]), textarea, select"
        );
    }

    function handleClick(event) {
      if (document.hidden) return;

      const target = event.target instanceof Element
        ? event.target.closest("button, input, select, textarea, a")
        : null;

      if (!target || !workspace?.contains(target)) return;

      collector.click(
        event.clientX,
        event.clientY,
        target
      );
    }

    let lastMove = -Infinity;

    function handleMove(event) {
      if (document.hidden || event.pointerType === "touch") {
        return;
      }

      const now = performance.now();

      if (now - lastMove < 50) return;

      lastMove = now;

      collector.move(
        event.clientX,
        event.clientY
      );
    }

    function handleFocus(event) {
      if (isField(event.target)) {
        collector.focus();
      }
    }

    function handleBlur(event) {
      if (isField(event.target)) {
        collector.blur();
      }
    }

    function handleActivity(event) {
      if (isField(event.target)) {
        collector.activity();
      }
    }

    function handleInvalid(event) {
      if (isField(event.target)) {
        collector.validationError();
      }
    }

    function handleVisibility() {
      if (document.hidden) {
        collector.pause();
      } else {
        collector.resume();
      }
    }

    workspace?.addEventListener("click", handleClick);
    workspace?.addEventListener("pointermove", handleMove);
    workspace?.addEventListener("focusin", handleFocus);
    workspace?.addEventListener("focusout", handleBlur);
    workspace?.addEventListener("input", handleActivity);
    workspace?.addEventListener("change", handleActivity);
    workspace?.addEventListener("invalid", handleInvalid, true);

    document.addEventListener(
      "visibilitychange",
      handleVisibility
    );

    handleVisibility();

    client.connect();

    const timer = setInterval(() => {
      if (!active || document.hidden) return;

      const snapshot = collector.snapshot();

      setMetrics(snapshot);
      client.sendTelemetry(snapshot);
    }, Math.max(500, intervalMs));

    return () => {
      active = false;

      clearInterval(timer);

      workspace?.removeEventListener("click", handleClick);
      workspace?.removeEventListener("pointermove", handleMove);
      workspace?.removeEventListener("focusin", handleFocus);
      workspace?.removeEventListener("focusout", handleBlur);
      workspace?.removeEventListener("input", handleActivity);
      workspace?.removeEventListener("change", handleActivity);
      workspace?.removeEventListener("invalid", handleInvalid, true);

      document.removeEventListener(
        "visibilitychange",
        handleVisibility
      );

      client.disconnect();
      collector.reset();

      collectorRef.current = null;
      clientRef.current = null;
    };
  }, [enabled, intervalMs, url, onResult, onDisconnect]);

  const reportValidationError = useCallback(() => {
    collectorRef.current?.validationError();
  }, []);

  const reportFailedClick = useCallback(() => {
    collectorRef.current?.failedClick();
  }, []);

  const reportSuccessfulClick = useCallback(() => {
    collectorRef.current?.successfulClick();
  }, []);

  const resetTelemetry = useCallback(() => {
    collectorRef.current?.reset();

    if (document.hidden) {
      collectorRef.current?.pause();
    }

    setMetrics(EMPTY_METRICS);
    setServerResult(null);
  }, []);

  return {
    workspaceRef,
    metrics,
    connection,
    serverResult,
    sessionId,
    reportValidationError,
    reportFailedClick,
    reportSuccessfulClick,
    resetTelemetry
  };
}

