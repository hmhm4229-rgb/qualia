export async function register() {
  // Sentry は環境変数が設定されている場合のみ有効化
  if (!process.env.SENTRY_DSN) {
    return; // DSN が無い場合はスキップ
  }

  if (process.env.NEXT_RUNTIME === "nodejs") {
    await import("./sentry.server.config");
  }

  if (process.env.NEXT_RUNTIME === "edge") {
    await import("./sentry.edge.config");
  }
}
