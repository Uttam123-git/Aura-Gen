export class GenerationLimitError extends Error {
  constructor(code) {
    super("Generation resource limit reached");
    this.name = "GenerationLimitError";
    this.code = code;
  }
}

export function createGenerationBudget({
  maxConcurrent = 2,
  maxRequests = 30,
  windowMs = 3600000,
  clock = Date.now
} = {}) {
  for (const value of [
    maxConcurrent,
    maxRequests,
    windowMs
  ]) {
    if (!Number.isSafeInteger(value) || value < 1) {
      throw new RangeError("Invalid generation budget");
    }
  }

  let active = 0;
  let timestamps = [];
  let completed = 0;
  let failed = 0;
  let rejected = 0;

  function prune() {
    const cutoff = clock() - windowMs;

    timestamps = timestamps.filter(
      timestamp => timestamp > cutoff
    );
  }

  async function execute(operation) {
    if (typeof operation !== "function") {
      throw new TypeError("Operation required");
    }

    prune();

    if (active >= maxConcurrent) {
      rejected++;
      throw new GenerationLimitError(
        "CONCURRENCY_LIMIT"
      );
    }

    if (timestamps.length >= maxRequests) {
      rejected++;
      throw new GenerationLimitError(
        "REQUEST_BUDGET_EXHAUSTED"
      );
    }

    timestamps.push(clock());
    active++;

    try {
      const result = await operation();

      completed++;

      return result;
    } catch (error) {
      failed++;
      throw error;
    } finally {
      active--;
    }
  }

  function getState() {
    prune();

    return {
      active,
      completed,
      failed,
      rejected,
      maxConcurrent,
      maxRequests,
      requestsInWindow: timestamps.length,
      remainingRequests: Math.max(
        0,
        maxRequests - timestamps.length
      )
    };
  }

  return {
    execute,
    getState
  };
}
