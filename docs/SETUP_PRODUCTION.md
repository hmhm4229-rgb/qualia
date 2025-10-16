# Qualia 本番環境セットアップガイド

このガイドでは、Qualiaアプリケーションを本番環境にデプロイするための手順を説明します。

---

## 📋 前提条件

- Node.js 20以上
- PostgreSQLデータベース（Vercel Postgres、Supabase、PlanetScale等）
- Upstash Redisアカウント（レート制限用）
- Sentryアカウント（エラー監視用）
- AWSアカウント（データベースバックアップ用、オプション）

---

## 🚀 1. 依存関係のインストール

```bash
npm install
```

新しく追加されたパッケージ:
- `next-auth@5.0.0-beta.25` - 認証システム
- `@auth/prisma-adapter` - Prismaアダプター
- `bcryptjs` - パスワードハッシュ化
- `@sentry/nextjs` - エラー監視
- `@upstash/redis` + `@upstash/ratelimit` - レート制限
- `pino` + `pino-http` - 構造化ログ
- `@vercel/analytics` - アナリティクス

---

## 🗄️ 2. データベース設定

### PostgreSQLへの移行

#### オプションA: Vercel Postgres（推奨）

```bash
# Vercel CLIをインストール
npm i -g vercel

# Vercelプロジェクトにリンク
vercel link

# PostgreSQLデータベースを作成
vercel postgres create

# 環境変数を自動設定
vercel env pull
```

#### オプションB: Supabase

1. [Supabase](https://supabase.com/)でプロジェクト作成
2. Database → Connection stringをコピー
3. `.env`に設定:
```env
DATABASE_URL="postgresql://postgres:[PASSWORD]@[HOST]:5432/postgres"
DIRECT_URL="postgresql://postgres:[PASSWORD]@[HOST]:5432/postgres"
```

### マイグレーション実行

```bash
# Prisma Clientを生成
npx prisma generate

# マイグレーションを実行
npx prisma migrate deploy

# データベースに問題データをインポート
npm run import:otsu4
```

---

## 🔐 3. 認証設定（Auth.js v5）

### AUTH_SECRETの生成

```bash
# ランダムな32文字以上の文字列を生成
openssl rand -base64 32
```

`.env`に追加:
```env
AUTH_SECRET=<生成された文字列>
NEXTAUTH_URL=https://your-domain.com
```

### OAuth設定（オプション）

#### GitHub OAuth

1. [GitHub Developer Settings](https://github.com/settings/developers)
2. "New OAuth App"をクリック
3. 設定:
   - Application name: Qualia
   - Homepage URL: `https://your-domain.com`
   - Authorization callback URL: `https://your-domain.com/api/auth/callback/github`
4. Client IDとClient Secretを`.env`に追加:

```env
GITHUB_CLIENT_ID=your_client_id
GITHUB_CLIENT_SECRET=your_client_secret
```

#### Google OAuth

1. [Google Cloud Console](https://console.cloud.google.com/)
2. プロジェクト作成
3. APIs & Services → OAuth consent screen
4. Credentials → Create Credentials → OAuth 2.0 Client ID
5. Authorized redirect URIs: `https://your-domain.com/api/auth/callback/google`
6. `.env`に追加:

```env
GOOGLE_CLIENT_ID=your_client_id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=your_client_secret
```

---

## 🛡️ 4. Sentry設定（エラー監視）

### Sentryプロジェクト作成

1. [Sentry](https://sentry.io/)でアカウント作成
2. プロジェクト作成（Platform: Next.js）
3. DSNをコピー

`.env`に追加:
```env
SENTRY_DSN=https://xxx@xxx.ingest.sentry.io/xxx
NEXT_PUBLIC_SENTRY_DSN=https://xxx@xxx.ingest.sentry.io/xxx
SENTRY_ORG=your-org
SENTRY_PROJECT=your-project
```

### Sentryトークン（ビルド用、オプション）

```bash
# Sentry CLIトークンを生成
# Settings → Account → API → Auth Tokens → Create New Token
```

Vercel環境変数に設定:
```bash
vercel env add SENTRY_AUTH_TOKEN
```

---

## ⚡ 5. Upstash Redis設定（レート制限）

### Upstash Redisデータベース作成

1. [Upstash Console](https://console.upstash.com/)
2. Create Database
   - Name: qualia-ratelimit
   - Type: Regional
   - Region: 最寄りのリージョン（例: Tokyo）
3. REST APIタブから接続情報をコピー

`.env`に追加:
```env
UPSTASH_REDIS_REST_URL=https://xxx.upstash.io
UPSTASH_REDIS_REST_TOKEN=xxx
```

---

## 💳 6. Stripe設定（決済）

### 本番モード設定

1. [Stripe Dashboard](https://dashboard.stripe.com/)
2. Developers → API keys
3. Publishable keyとSecret keyをコピー

`.env`を更新:
```env
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_live_xxx
STRIPE_SECRET_KEY=sk_live_xxx
```

### Webhook設定

1. Developers → Webhooks → Add endpoint
2. Endpoint URL: `https://your-domain.com/api/stripe/webhook`
3. Events to send:
   - `customer.subscription.created`
   - `customer.subscription.updated`
   - `customer.subscription.deleted`
   - `invoice.payment_succeeded`
   - `invoice.payment_failed`
4. Signing secretをコピー

```env
STRIPE_WEBHOOK_SECRET=whsec_xxx
```

### Price ID設定

1. Products → Create product
   - Light: ¥980/月
   - Pro: ¥1,480/月
2. Price IDをコピー

```env
STRIPE_PRICE_LIGHT=price_xxx
STRIPE_PRICE_PRO=price_yyy
```

---

## 📧 7. Resend設定（メール送信）

既に設定済みですが、確認事項:

```env
RESEND_API_KEY=re_xxx
MAIL_FROM="Qualia <no-reply@qualia-learning.org>"
MAIL_TO_ADMIN="qualia.sikaku@gmail.com"
```

---

## 🔄 8. データベースバックアップ設定

### AWS S3バケット作成

```bash
# AWS CLIでS3バケット作成
aws s3 mb s3://qualia-backups --region ap-northeast-1
```

### IAMユーザー作成

1. AWS Console → IAM → Users → Create user
2. Permissions: S3 full access (または特定バケットのみ)
3. Access keyを作成

### GitHub Secretsに設定

```bash
# GitHub Repository → Settings → Secrets and variables → Actions
```

必要なSecrets:
- `DATABASE_URL` - 本番DB接続文字列
- `AWS_ACCESS_KEY_ID` - AWSアクセスキーID
- `AWS_SECRET_ACCESS_KEY` - AWSシークレットキー
- `AWS_REGION` - ap-northeast-1
- `S3_BACKUP_BUCKET` - qualia-backups

---

## 🌐 9. Vercelデプロイ

### Vercelプロジェクト作成

```bash
# Vercel CLIでデプロイ
vercel --prod
```

### 環境変数設定

Vercel Dashboard → Settings → Environment Variables

すべての`.env`変数を設定:

**必須変数:**
- `DATABASE_URL`
- `DIRECT_URL`
- `AUTH_SECRET`
- `NEXTAUTH_URL`
- `UPSTASH_REDIS_REST_URL`
- `UPSTASH_REDIS_REST_TOKEN`
- `SENTRY_DSN`
- `NEXT_PUBLIC_SENTRY_DSN`
- `STRIPE_SECRET_KEY`
- `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`
- `STRIPE_WEBHOOK_SECRET`
- `RESEND_API_KEY`

**オプション変数:**
- `GITHUB_CLIENT_ID`
- `GITHUB_CLIENT_SECRET`
- `GOOGLE_CLIENT_ID`
- `GOOGLE_CLIENT_SECRET`
- `OPENAI_API_KEY`
- `NEXT_PUBLIC_RECAPTCHA_KEY`
- `RECAPTCHA_SECRET`

### デプロイコマンド設定

Vercel Dashboard → Settings → General → Build & Development Settings:

- Build Command: `npm run build`
- Output Directory: `.next`
- Install Command: `npm install`

---

## 🔍 10. 動作確認

### ヘルスチェック

```bash
curl https://your-domain.com/api/health/db
```

期待されるレスポンス:
```json
{"status": "ok", "timestamp": "..."}
```

### 認証テスト

1. `/signin`にアクセス
2. 新規登録 → `/register` (未実装の場合は作成が必要)
3. メール/パスワードでログイン
4. GitHub/Googleでログイン（設定した場合）

### レート制限テスト

```bash
# 60リクエスト/分を超える
for i in {1..65}; do
  curl https://your-domain.com/api/ping
done
```

61回目以降で429エラーが返ることを確認。

### Sentryエラーテスト

```bash
# 意図的にエラーを発生
curl https://your-domain.com/api/test/error
```

Sentry Dashboardでエラーが表示されることを確認。

---

## 📊 11. 監視設定

### Sentry Alerts

1. Sentry → Alerts → Create Alert Rule
2. 条件:
   - When: An error occurs
   - Filter: environment: production
   - Action: Send notification to #alerts (Slack連携推奨)

### Upstash監視

Upstash Console → Database → Metrics で以下を確認:
- リクエスト数
- レート制限発動回数

### Vercel Analytics

Vercel Dashboard → Analytics で以下を確認:
- ページビュー
- レスポンス時間
- エラー率

---

## 🔐 12. セキュリティチェックリスト

- [ ] AUTH_SECRETが32文字以上のランダム文字列
- [ ] HTTPS強制（Vercelは自動）
- [ ] セキュリティヘッダー設定済み
- [ ] レート制限動作確認
- [ ] Stripe Webhook署名検証
- [ ] Sentryでエラー監視
- [ ] データベースバックアップ自動化
- [ ] 環境変数がGitにコミットされていないことを確認
- [ ] `.env.local`が`.gitignore`に含まれていることを確認

---

## 🐛 13. トラブルシューティング

### Auth.js v5エラー: "Missing AUTH_SECRET"

```bash
# AUTH_SECRETを生成して設定
openssl rand -base64 32
```

### Prisma Migration Error

```bash
# スキーマをリセット（開発環境のみ！）
npx prisma migrate reset

# または手動でマイグレーション
npx prisma migrate deploy
```

### Upstash Connection Error

- UPSTASH_REDIS_REST_URLに`https://`が含まれているか確認
- Upstash Consoleでデータベースがアクティブか確認

### Sentry Not Reporting Errors

```typescript
// 手動でエラーを送信してテスト
import * as Sentry from "@sentry/nextjs";

Sentry.captureException(new Error("Test error"));
```

---

## 📚 14. 次のステップ

### CI/CD改善

```yaml
# .github/workflows/ci.yml
name: CI
on: [push, pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
      - run: npm ci
      - run: npm run typecheck
      - run: npm run lint
      - run: npm run build
```

### パフォーマンス最適化

- React Queryでデータフェッチング最適化
- Redisキャッシュ導入
- 画像最適化（WebP変換）
- Bundle分析（`ANALYZE=true npm run build`）

### モニタリング拡充

- Grafana + Prometheusでメトリクス可視化
- Lighthouseスコア自動測定
- アップタイム監視（Uptime Robot等）

---

## 🆘 サポート

問題が発生した場合:

1. [ドキュメント](./PRODUCTION_READINESS.md)を確認
2. [GitHub Issues](https://github.com/your-org/qualia/issues)で既知の問題を検索
3. 新しいIssueを作成（エラーログ、環境情報を含める）

---

**セットアップ完了！🎉**

本番環境での運用を開始できます。定期的にログとメトリクスを確認し、問題を早期に発見しましょう。
