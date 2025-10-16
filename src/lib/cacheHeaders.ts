// SWR (Stale-While-Revalidate) キャッシュヘッダーユーティリティ

/**
 * GET APIレスポンスに適切なCache-Controlヘッダーを追加
 * @param maxAge キャッシュの最大有効期間（秒）
 * @param staleWhileRevalidate 古くなったキャッシュを返しつつバックグラウンドで再検証する期間（秒）
 */
export function getCacheHeaders(maxAge = 30, staleWhileRevalidate = 60) {
  return {
    'Cache-Control': `public, max-age=${maxAge}, stale-while-revalidate=${staleWhileRevalidate}`,
  };
}

/**
 * 頻繁に変わらないデータ用（履歴、統計など）
 */
export function getLongCacheHeaders() {
  return getCacheHeaders(60, 300); // 1分間fresh、5分間stale-while-revalidate
}

/**
 * リアルタイム性が必要なデータ用（ドリル問題、ミッションなど）
 */
export function getShortCacheHeaders() {
  return getCacheHeaders(10, 30); // 10秒間fresh、30秒間stale-while-revalidate
}

/**
 * ほぼ不変のデータ用（タグ辞書、FAQ など）
 */
export function getImmutableCacheHeaders() {
  return getCacheHeaders(3600, 86400); // 1時間fresh、1日間stale-while-revalidate
}
