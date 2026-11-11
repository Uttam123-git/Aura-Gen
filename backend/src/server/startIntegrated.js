import { createIntegratedApp } from "./integratedApp.js";

const port = Number(process.env.PORT || 8000);

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new RangeError("PORT must be between 1 and 65535");
}

const { server, gateway } = createIntegratedApp();

let stopping = false;

server.on("error", error => {
  console.error("AuraGen server error:", error.message);
  process.exitCode = 1;
  void shutdown();
});

server.listen(port, "127.0.0.1", () => {
  console.log("AuraGen integrated server started");
  console.log(`HTTP: http://127.0.0.1:${port}`);
  console.log(`WebSocket: ws://127.0.0.1:${port}/ws/telemetry`);
  console.log(`Mode: ${process.env.AURAGEN_MOCK === "1" ? "Mock" : "Live"}`);
});

async function shutdown() {
  if (stopping) return;
  stopping = true;

  console.log("Shutting down AuraGen...");

  try {
    await gateway.close();

    if (server.listening) {
      await new Promise((resolve, reject) => {
        server.close(error => {
          if (error) reject(error);
          else resolve();
        });
      });
    }

    console.log("AuraGen stopped successfully");
  } catch (error) {
    console.error("Shutdown failed:", error.message);
    process.exitCode = 1;
  }
}

process.once("SIGINT", shutdown);
process.once("SIGTERM", shutdown);
