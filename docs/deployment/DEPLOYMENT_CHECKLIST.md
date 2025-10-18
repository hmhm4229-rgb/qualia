# Qualia 本番デプロイチェックリスト

**最終確認日**: 2025年10月16日
**ステータス**: ✅ 実装完了

---

## 📋 実装状況確認

### ✅ 完了済み実装

#### 1. 認証システム（Auth.js v5）
- ✅ [src/auth.ts](../src/auth.ts) - Credentials + GitHub + Google OAuth
- ✅ [src/lib/hash.ts](../src/lib/hash.ts) - bcryptjs パスワードハッシュ化
- ✅ [src/app/api/auth/[...nextauth]/route.ts](../src/app/api/auth/[...nextauth]/route.ts) - 認証エンドポイント
- ✅ [src/app/api/auth/register/route.ts](../src/app/api/auth/register/route.ts) - ユーザー登録API
- ✅ [src/app/signin/page.tsx](../src/app/signin/page.tsx) - サインインページ
- ✅ データベースセッション管理
- ✅ ロール（user/admin）対応

#### 2. データベース（PostgreSQL）
- ✅ [prisma/schema.prisma](../prisma/schema.prisma) - PostgreSQL対応完了
- ✅ Auth.js v5モデル（User, Account, Session, VerificationToken）
- ✅ 既存アプリモデル（Question, Subscription, DrillSession等）維持

#### 3. レート制限（Upstash Redis）
- ✅ [middleware.ts](../middleware.ts) - 60 requests/分
- ✅ ユーザーID or IPベース識別
- ✅ 429レスポンス + RateLimitヘッダー
- ✅ Retry-Afterヘッダー対応

#### 4. エラー監視（Sentry）
- ✅ [sentry.client.config.ts](../sentry.client.config.ts)
- ✅ [sentry.server.config.ts](../sentry.server.config.ts)
- ✅ [sentry.edge.config.ts](../sentry.edge.config.ts)
- ✅ [instrumentation.ts](../instrumentation.ts)
- ✅ PII自動削除機能

#### 5. セキュリティヘッダー
- ✅ [middleware.ts](../middleware.ts) - 動的設定
- ✅ [next.config.ts](../next.config.ts) - 静的設定
- ✅ HSTS, X-Frame-Options, X-Content-Type-Options, Referrer-Policy

#### 6. 構造化ログ（Pino）
- ✅ [src/lib/logger.ts](../src/lib/logger.ts)
- ✅ [src/app/api/_lib/with-logging.ts](../src/app/api/_lib/with-logging.ts)

#### 7. データベースバックアップ
- ✅ [.github/workflows/db-backup.yml](../.github/workflows/db-backup.yml)
- ✅ 毎日JST 03:15自動実行
- ✅ PostgreSQL → AWS S3

#### 8. 依存関係
- ✅ [package.json](../package.json) - すべて最新版

#### 9. 環境変数
- ✅ [.env.example](../.env.example) - 完全なテンプレート

---

## 🚀 デプロイ前チェック

### 必須環境変数

```bash
# 認証
AUTH_SECRET=<openssl rand -base64 32で生成>
NEXTAUTH_URL=https://your-domain.com

# データベース
DATABASE_URL=postgresql://...
DIRECT_URL=postgresql://...

# レート制限
UPSTASH_REDIS_REST_URL=https://...
UPSTASH_REDIS_REST_TOKEN=...

# エラー監視
SENTRY_DSN=https://...
NEXT_PUBLIC_SENTRY_DSN=https://...

# 決済（既存）
STRIPE_SECRET_KEY=sk_live_...
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_live_...
STRIPE_WEBHOOK_SECRET=whsec_...

# メール（既存）
RESEND_API_KEY=re_...
```

### オプション環境変数

```bash
# OAuth
GITHUB_CLIENT_ID=...
GITHUB_CLIENT_SECRET=...
GOOGLE_CLIENT_ID=...
GOOGLE_CLIENT_SECRET=...

# バックアップ
AWS_ACCESS_KEY_ID=...
AWS_SECRET_ACCESS_KEY=...
AWS_REGION=ap-northeast-1
S3_BACKUP_BUCKET=...

# Sentry（ビルド時）
SENTRY_ORG=...
SENTRY_PROJECT=...
```

---

## ✅ デプロイ手順

### 1. ローカルテスト

```bash
# 依存関係インストール
npm install

# 型チェック
npm run typecheck

# Lint
npm run lint

# ビルド
npm run build

# 開発サーバー起動
npm run dev
```

### 2. 環境変数設定（Vercel）

```bash
# Vercel CLIログイン
vercel login

# プロジェクトリンク
vercel link

# 環境変数設定
vercel env add AUTH_SECRET production
vercel env add DATABASE_URL production
vercel env add UPSTASH_REDIS_REST_URL production
vercel env add UPSTASH_REDIS_REST_TOKEN production
vercel env add SENTRY_DSN production
vercel env add NEXT_PUBLIC_SENTRY_DSN production
# ... その他すべての環境変数
```

### 3. データベースマイグレーション

```bash
# 本番DBに接続（環境変数設定後）
npx prisma migrate deploy

# または Vercelで自動実行設定
# Settings → General → Build & Development Settings
# Build Command: npm run build && npx prisma migrate deploy
```

### 4. GitHub Secrets設定（バックアップ用）

GitHub Repository → Settings → Secrets and variables → Actions

必須Secrets:
- `DATABASE_URL`
- `AWS_ACCESS_KEY_ID`
- `AWS_SECRET_ACCESS_KEY`
- `AWS_REGION`
- `S3_BACKUP_BUCKET`

### 5. デプロイ

```bash
# 本番デプロイ
vercel --prod
```

---

## 🧪 デプロイ後テスト

### 1. 認証テスト

```bash
# ヘルスチェック
curl https://your-domain.com/api/health/db

# サインインページ確認
open https://your-domain.com/signin
```

手動確認:
- [ ] メール/パスワードでログイン成功
- [ ] GitHubでログイン成功（設定した場合）
- [ ] Googleでログイン成功（設定した場合）
- [ ] ログイン後 `/dashboard` に遷移

### 2. レート制限テスト

```bash
# 60回以上リクエスト
for i in {1..65}; do
  curl https://your-domain.com/api/ping
  sleep 0.1
done
```

期待結果:
- [ ] 61回目以降で 429 Too Many Requests
- [ ] `RateLimit-Limit: 60` ヘッダー
- [ ] `RateLimit-Remaining: 0` ヘッダー
- [ ] `Retry-After` ヘッダー

### 3. セキュリティヘッダーテスト

```bash
curl -I https://your-domain.com
```

期待ヘッダー:
- [ ] `X-Frame-Options: DENY`
- [ ] `X-Content-Type-Options: nosniff`
- [ ] `Referrer-Policy: strict-origin-when-cross-origin`
- [ ] `Strict-Transport-Security: max-age=63072000; includeSubDomains; preload`

### 4. Sentryエラーテスト

```bash
# 意図的にエラー発生（テスト用エンドポイント作成推奨）
curl https://your-domain.com/api/test/error
```

確認:
- [ ] Sentry Dashboardにエラーが表示される
- [ ] ユーザーメール等のPIIが削除されている

### 5. バックアップテスト

GitHub Actions:
- [ ] db-backup ワークフローを手動実行（workflow_dispatch）
- [ ] AWS S3バケットにダンプファイルが作成される
- [ ] ファイルパス: `s3://bucket/qualia/pg/YYYYMMDD/backup-HHMMSS.dump`

---

## 📊 監視設定

### Vercel Dashboard

1. **Analytics**
   - ページビュー
   - レスポンス時間
   - エラー率

2. **Logs**
   - サーバーログ
   - エラーログ
   - ビルドログ

### Sentry Dashboard

1. **Alerts設定**
   ```
   Alerts → Create Alert Rule
   - When: An error occurs
   - Filter: environment: production
   - Action: Send notification (Slack推奨)
   ```

2. **Release Tracking**
   ```bash
   # package.jsonに追加
   "version": "1.0.0"

   # ビルド時にリリース作成
   sentry-cli releases new ${VERSION}
   ```

### Upstash Dashboard

1. **Redis Metrics**
   - リクエスト数
   - レート制限発動回数
   - メモリ使用量

2. **Alerts設定**
   - 高負荷時の通知
   - エラー率閾値

---

## 🔒 セキュリティ最終確認

### 認証
- [ ] AUTH_SECRETが32文字以上のランダム文字列
- [ ] パスワードがbcryptでハッシュ化（saltRounds: 12）
- [ ] セッションがデータベース管理
- [ ] HTTPS強制（Vercel自動）

### API保護
- [ ] 全APIエンドポイントにレート制限
- [ ] 認証が必要なエンドポイントで `auth()` チェック
- [ ] 管理者APIでロールチェック

### データ保護
- [ ] PrismaによるSQLインジェクション対策
- [ ] zodによる入力バリデーション
- [ ] Sentryでエラー時のPII自動削除

### ヘッダー
- [ ] HSTS設定済み
- [ ] X-Frame-Options設定済み
- [ ] X-Content-Type-Options設定済み
- [ ] Referrer-Policy設定済み

---

## 📝 トラブルシューティング

### 問題: Auth.js v5 "Missing AUTH_SECRET"

**解決策:**
```bash
# AUTH_SECRETを生成
openssl rand -base64 32

# Vercelに設定
vercel env add AUTH_SECRET production
```

### 問題: Upstash Connection Error

**解決策:**
1. Upstash Console でデータベース確認
2. URLに `https://` が含まれているか確認
3. TOKENが正しいか確認

### 問題: Sentry Not Reporting

**解決策:**
```typescript
// 手動テスト
import * as Sentry from "@sentry/nextjs";
Sentry.captureException(new Error("Test"));
```

### 問題: Prisma Migration Failed

**解決策:**
```bash
# マイグレーション状態確認
npx prisma migrate status

# マイグレーション再実行
npx prisma migrate deploy

# または手動SQL実行
npx prisma migrate resolve --rolled-back <migration-name>
```

---

## 🎯 パフォーマンス目標

### Core Web Vitals

- **LCP (Largest Contentful Paint)**: < 2.5s
- **FID (First Input Delay)**: < 100ms
- **CLS (Cumulative Layout Shift)**: < 0.1

### API応答時間

- **GET /api/questions**: < 200ms
- **POST /api/drill/answer**: < 500ms
- **POST /api/auth/signin**: < 1s

### Lighthouse スコア

- **Performance**: 90+
- **Accessibility**: 95+
- **Best Practices**: 90+
- **SEO**: 90+

測定:
```bash
npm install -g lighthouse
lighthouse https://your-domain.com --view
```

---

## ✅ 最終チェックリスト

### デプロイ前
- [ ] 全環境変数設定完了
- [ ] ローカルビルド成功
- [ ] 型チェック・Lint通過
- [ ] Prismaマイグレーション準備完了

### デプロイ後
- [ ] 認証動作確認
- [ ] レート制限動作確認
- [ ] セキュリティヘッダー確認
- [ ] Sentryエラー報告確認
- [ ] バックアップ動作確認

### 監視設定
- [ ] Vercel Analytics有効化
- [ ] Sentry Alerts設定
- [ ] Upstash監視設定
- [ ] GitHub Actions通知設定

---

## 📚 関連ドキュメント

- [PRODUCTION_READINESS.md](./PRODUCTION_READINESS.md) - 本番準備チェックリスト
- [SETUP_PRODUCTION.md](./SETUP_PRODUCTION.md) - セットアップガイド
- [PRODUCTION_IMPLEMENTATION.md](./PRODUCTION_IMPLEMENTATION.md) - 実装サマリー
- [QUESTION_VERIFICATION_REPORT.md](./QUESTION_VERIFICATION_REPORT.md) - 問題データ検証

---

**デプロイ準備完了！🚀**

すべての実装が完了し、本番環境にデプロイ可能な状態です。

---

**作成日**: 2025年10月16日
**最終更新**: 2025年10月16日
