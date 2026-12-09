export function createHeartbeatMonitor({
  timeoutMs = 60000,
  clock = Date.now
} = {}) {
  if (
    !Number.isFinite(timeoutMs) ||
    timeoutMs <= 0
  ) {
    throw new RangeError("Invalid heartbeat timeout");
  }

  const clients = new Map();

  function register(id) {
    clients.set(id, clock());
  }

  function acknowledge(id) {
    if (!clients.has(id)) return false;

    clients.set(id, clock());

    return true;
  }

  function remove(id) {
    clients.delete(id);
  }

  function expired() {
    const now = clock();

    return [...clients.entries()]
      .filter(
        ([, lastSeen]) =>
          now - lastSeen >= timeoutMs
      )
      .map(([id]) => id);
  }

  function clear() {
    clients.clear();
  }

  function size() {
    return clients.size;
  }

  return {
    register,
    acknowledge,
    remove,
    expired,
    clear,
    size
  };
}
