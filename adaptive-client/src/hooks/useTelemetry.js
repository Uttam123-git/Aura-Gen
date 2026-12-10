"use client";

import {
  useEffect,
  useRef,
  useState,
  useCallback
} from "react";

import {
  createTelemetryCollector
} from "../telemetry/collector.mjs";

import {
  createContextTracker,
  normalizeSection
} from "../telemetry/contextTracker.mjs";

import {
  createTelemetryClient
} from "../realtime/telemetryClient.mjs";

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
  const contextRef = useRef(null);
  const workspaceRef = useRef(null);

  const [reconnectVersion, setReconnectVersion] = useState(0);

  const reconnect = useCallback(() => {
    setReconnectVersion(version => version + 1);
  }, []);

  const [metrics, setMetrics] = useState(EMPTY_METRICS);
  const [context, setContext] = useState(null);
  const [connection, setConnection] = useState("disconnected");
  const [serverResult, setServerResult] = useState(null);
  const [sessionId, setSessionId] = useState(null);

  useEffect(() => {
    if (!enabled) {
      setMetrics(EMPTY_METRICS);
      setContext(null);
      setConnection("disconnected");
      setServerResult(null);
      setSessionId(null);
      return;
    }

    const clock = () => performance.now();

    const collector = createTelemetryCollector({
      clock
    });

    const tracker = createContextTracker({
      clock
    });

    collectorRef.current = collector;
    contextRef.current = tracker;

    let active = true;

    const workspace = workspaceRef.current;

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

    function sectionOf(target) {
      if (!(target instanceof Element)) {
        return null;
      }

      const element = target.closest(
        "[data-auragen-section]"
      );

      if (!element || !workspace?.contains(element)) {
        return null;
      }

      return normalizeSection(
        element.dataset.auragenSection
      );
    }

    function isField(target) {
      return target instanceof Element &&
        target.matches(
          "input:not([type=password]), textarea, select"
        );
    }

    function handleClick(event) {
      if (document.hidden) return;

      const target = event.target instanceof Element
        ? event.target.closest(
            "button, input, select, textarea, a"
          )
        : null;

      if (
        !target ||
        !workspace?.contains(target) ||
        target.matches("input[type=password]")
      ) {
        return;
      }

      collector.click(
        event.clientX,
        event.clientY,
        target
      );

      const section = sectionOf(target);

      if (section) {
        tracker.activate(section);

        tracker.record(
          section,
          "click",
          event.clientX,
          event.clientY,
          target
        );
      }
    }

    let lastMove = -Infinity;

    function handleMove(event) {
      if (
        document.hidden ||
        event.pointerType === "touch"
      ) {
        return;
      }

      const now = performance.now();

      if (now - lastMove < 50) return;

      lastMove = now;

      collector.move(
        event.clientX,
        event.clientY
      );

      tracker.record(
        sectionOf(event.target),
        "move",
        event.clientX,
        event.clientY
      );
    }

    function handleFocus(event) {
      if (document.hidden || !isField(event.target)) {
        return;
      }

      collector.focus();
      tracker.focus(sectionOf(event.target));
    }

    function handleBlur(event) {
      if (!isField(event.target)) return;

      collector.blur();
      tracker.blur();
    }

    function handleActivity(event) {
      if (document.hidden || !isField(event.target)) {
        return;
      }

      collector.activity();
      tracker.activity(sectionOf(event.target));
    }

    function handleInvalid(event) {
      if (document.hidden || !isField(event.target)) {
        return;
      }

      collector.validationError();

      tracker.record(
        sectionOf(event.target),
        "validationError"
      );
    }

    function handleVisibility() {
      if (document.hidden) {
        collector.pause();
        tracker.pause();
      } else {
        collector.resume();
        tracker.resume();
      }
    }

    const listeners = [
      ["click", handleClick, false],
      ["pointermove", handleMove, false],
      ["focusin", handleFocus, false],
      ["focusout", handleBlur, false],
      ["input", handleActivity, false],
      ["change", handleActivity, false],
      ["invalid", handleInvalid, true]
    ];

    for (const [name, handler, capture] of listeners) {
      workspace?.addEventListener(
        name,
        handler,
        capture
      );
    }

    document.addEventListener(
      "visibilitychange",
      handleVisibility
    );

    handleVisibility();

    client.connect();

    const timer = setInterval(() => {
      if (!active || document.hidden) return;

      const snapshot = collector.snapshot();
      const contextual = tracker.snapshot();

      setMetrics(snapshot);
      setContext(contextual);

      client.sendTelemetry(
        snapshot,
        contextual
      );
    }, Math.max(500, intervalMs));

    return () => {
      active = false;

      clearInterval(timer);

      for (const [name, handler, capture] of listeners) {
        workspace?.removeEventListener(
          name,
          handler,
          capture
        );
      }

      document.removeEventListener(
        "visibilitychange",
        handleVisibility
      );

      client.disconnect();
      collector.reset();
      tracker.reset();

      collectorRef.current = null;
      contextRef.current = null;
    };
  }, [enabled, intervalMs, url, onResult, onDisconnect, reconnectVersion]);

  const reportValidationError = useCallback(
    (section = null) => {
      collectorRef.current?.validationError();

      contextRef.current?.record(
        section,
        "validationError"
      );
    },
    []
  );

  const reportFailedClick = useCallback(() => {
    collectorRef.current?.failedClick();
  }, []);

  const reportSuccessfulClick = useCallback(() => {
    collectorRef.current?.successfulClick();
  }, []);

  const resetTelemetry = useCallback(() => {
    collectorRef.current?.reset();
    contextRef.current?.reset();

    if (document.hidden) {
      collectorRef.current?.pause();
      contextRef.current?.pause();
    }

    setMetrics(EMPTY_METRICS);
    setContext(null);
    setServerResult(null);
  }, []);

  return {
    workspaceRef,
    reconnect,
    metrics,
    context,
    connection,
    serverResult,
    sessionId,
    reportValidationError,
    reportFailedClick,
    reportSuccessfulClick,
    resetTelemetry
  };
}

