# Qualia 本番環境デプロイ - 環境変数チェックリスト

**作成日**: 2025-10-19
**ステータス**: デプロイ準備中

---

## 📋 必須環境変数

### 1. 認証システム (NextAuth.js)

```bash
# NextAuth 設定
NEXTAUTH_URL="https://app.qualia-learning.org"
AUTH_URL="https://app.qualia-learning.org"
NEXTAUTH_SECRET="<openssl rand -base64 32 で生成>"
AUTH_SECRET="<NEXTAUTH_SECRETと同じ値>"
AUTH_TRUST_HOST="false"  # 本番環境では false

# 生成コマンド:
# openssl rand -base64 32
```

### 2. Google OAuth (本番環境)

```bash
# Google Cloud Console で設定:
# https://console.cloud.google.com/apis/credentials

GOOGLE_CLIENT_ID="<本番環境用クライアントID>"
GOOGLE_CLIENT_SECRET="<本番環境用シークレット>"

# 承認済みリダイレクトURI に追加:
# https://app.qualia-learning.org/api/auth/callback/google
```

**設定手順:**
1. Google Cloud Console → 認証情報
2. 既存の OAuth 2.0 クライアント ID を選択 or 新規作成
3. 「承認済みのリダイレクト URI」に本番URLを追加:
   - `https://your-production-domain.com/api/auth/callback/google`
4. クライアント ID とシークレットをコピー

### 3. LINE Login (本番環境)

```bash
# LINE Developers Console で設定:
# https://developers.line.biz/console/

LINE_CLIENT_ID="<本番環境用チャンネルID>"
LINE_CLIENT_SECRET="<本番環境用シークレット>"

# Callback URL に追加:
# https://your-production-domain.com/api/auth/callback/line
```

**設定手順:**
1. LINE Developers Console → チャンネル設定
2. 「LINEログイン設定」タブ
3. 「コールバックURL」に本番URLを追加:
   - `https://app.qualia-learning.org/api/auth/callback/line`
4. チャンネル ID とシークレットをコピー

### 4. データベース (PostgreSQL)

```bash
# Vercel Postgres または Supabase

$1=<REDACTED>true"
DIRECT_URL="postgresql://user:password@host:5432/dbname"

# Vercel Postgres の場合:
# - Vercel Dashboard → Storage → Create Database → Postgres
# - 自動的に環境変数が設定される

# Supabase の場合:
# - Project Settings → Database → Connection String
# - "Connection Pooling" と "Direct Connection" の両方をコピー
```

### 5. 決済システム (Stripe)

```bash
# Stripe Dashboard で本番環境キーを取得:
# https://dashboard.stripe.com/apikeys

STRIPE_SECRET_KEY="sk_live_<本番環境シークレットキー>"
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY="pk_live_<本番環境公開キー>"
STRIPE_WEBHOOK_SECRET="whsec_<Webhookエンドポイントのシークレット>"

# Webhook 設定:
# https://dashboard.stripe.com/webhooks
# Endpoint URL: https://app.qualia-learning.org/api/webhooks/stripe
```

### 6. メール送信 (Resend)

```bash
# Resend Dashboard:
# https://resend.com/api-keys

RESEND_API_KEY="re_<本番環境APIキー>"
```

---

## 🔧 オプション環境変数

### 7. エラー監視 (Sentry) - 推奨

```bash
# Sentry Dashboard:
# https://sentry.io/settings/<org>/projects/<project>/keys/

SENTRY_DSN="https://<key>@<org>.ingest.sentry.io/<project>"
NEXT_PUBLIC_SENTRY_DSN="<同じ値>"

# ビルド時のソースマップアップロード用
SENTRY_ORG="<組織名>"
SENTRY_PROJECT="<プロジェクト名>"
SENTRY_AUTH_TOKEN="<認証トークン>"
```

### 8. レート制限 (Upstash Redis) - 推奨

```bash
# Upstash Console:
# https://console.upstash.com/

UPSTASH_REDIS_REST_URL="https://<endpoint>.upstash.io"
UPSTASH_REDIS_REST_TOKEN="<トークン>"
```

### 9. データベースバックアップ (AWS S3) - 推奨

```bash
# AWS IAM でアクセスキーを作成:
# https://console.aws.amazon.com/iam/

AWS_ACCESS_KEY_ID="<アクセスキー>"
AWS_SECRET_ACCESS_KEY="<シークレットキー>"
AWS_REGION="ap-northeast-1"
S3_BACKUP_BUCKET="<バケット名>"
```

---

## ✅ 環境変数設定手順 (Vercel)

### 方法1: Vercel Dashboard

1. Vercel Dashboard → プロジェクト選択
2. Settings → Environment Variables
3. 各環境変数を追加:
   - Name: `NEXTAUTH_URL`
   - Value: `https://your-domain.com`
   - Environment: `Production` にチェック
   - Add ボタンをクリック

### 方法2: Vercel CLI

```bash
# Vercel CLI インストール
npm install -g vercel

# ログイン
vercel login

# プロジェクトにリンク
vercel link

# 環境変数を追加 (production 環境)
vercel env add NEXTAUTH_URL production
# → プロンプトに値を入力: https://your-domain.com

vercel env add NEXTAUTH_SECRET production
# → プロンプトに値を入力: (openssl rand -base64 32 の出力)

vercel env add GOOGLE_CLIENT_ID production
vercel env add GOOGLE_CLIENT_SECRET production
vercel env add LINE_CLIENT_ID production
vercel env add LINE_CLIENT_SECRET production
vercel env add DATABASE_URL production
vercel env add DIRECT_URL production
vercel env add STRIPE_SECRET_KEY production
vercel env add NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY production
vercel env add STRIPE_WEBHOOK_SECRET production
vercel env add RESEND_API_KEY production

# オプション
vercel env add SENTRY_DSN production
vercel env add NEXT_PUBLIC_SENTRY_DSN production
vercel env add UPSTASH_REDIS_REST_URL production
vercel env add UPSTASH_REDIS_REST_TOKEN production
```

### 方法3: .env ファイルから一括設定

```bash
# .env.production を作成
cat > .env.production << 'EOF'
NEXTAUTH_URL=https://your-domain.com
NEXTAUTH_SECRET=<生成したシークレット>
GOOGLE_CLIENT_ID=<本番環境ID>
GOOGLE_CLIENT_SECRET=<本番環境シークレット>
# ... その他の環境変数
EOF

# Vercel CLI で一括設定
vercel env pull .env.production
```

---

## 🧪 環境変数の検証

### ローカルで検証

```bash
# .env.production.local を作成 (本番環境の環境変数を設定)
cp .env.local .env.production.local

# 本番モードでビルド
NODE_ENV=production npm run build

# 本番モードで起動
NODE_ENV=production npm run start

# 動作確認:
# http://localhost:3001
```

### Vercel Preview環境で検証

```bash
# Preview環境にデプロイ
vercel

# → デプロイされたURLで動作確認
# → Google/LINE OAuth が動作するか確認
```

---

## 📊 現在の設定状況

### ✅ 開発環境 (.env.local)

- ✅ NEXTAUTH_URL: `http://localhost:3001`
- ✅ NEXTAUTH_SECRET: 設定済み
- ✅ GOOGLE_CLIENT_ID: 開発環境用 (localhost コールバック登録済み)
- ✅ GOOGLE_CLIENT_SECRET: 設定済み
- ✅ LINE_CLIENT_ID: 開発環境用 (localhost コールバック登録済み)
- ✅ LINE_CLIENT_SECRET: 設定済み

### ⚠️ 本番環境 (Vercel)

- ⚠️ NEXTAUTH_URL: 未設定 → 本番ドメイン決定後に設定
- ⚠️ NEXTAUTH_SECRET: 未設定 → 新規生成が必要
- ⚠️ GOOGLE_CLIENT_ID: 未設定 → 本番環境用に新規作成 or 既存に本番URLを追加
- ⚠️ GOOGLE_CLIENT_SECRET: 未設定
- ⚠️ LINE_CLIENT_ID: 未設定 → 本番環境用に新規作成 or 既存に本番URLを追加
- ⚠️ LINE_CLIENT_SECRET: 未設定
- ⚠️ DATABASE_URL: 未設定 → Vercel Postgres 作成が必要
- ⚠️ STRIPE_SECRET_KEY: 未設定 → 本番環境キーが必要
- ⚠️ RESEND_API_KEY: 未設定 → 既存キーを使用可能

---

## 🚀 デプロイ前チェックリスト

### 必須

- [ ] 本番ドメインが決定している
- [ ] NEXTAUTH_SECRET を生成済み (`openssl rand -base64 32`)
- [ ] Google OAuth: 本番URLを承認済みリダイレクトURIに追加
- [ ] LINE Login: 本番URLをコールバックURLに追加
- [ ] DATABASE_URL: Vercel Postgres or Supabase を作成済み
- [ ] STRIPE_SECRET_KEY: 本番環境キーを取得済み
- [ ] RESEND_API_KEY: 設定済み
- [ ] すべての環境変数を Vercel に設定済み

### 推奨

- [ ] Sentry プロジェクトを作成済み
- [ ] Upstash Redis データベースを作成済み
- [ ] AWS S3 バケットを作成済み (バックアップ用)

### テスト

- [ ] Preview 環境でビルドが成功
- [ ] Preview 環境で認証フローが動作
- [ ] Preview 環境で決済テストが成功

---

## 📝 デプロイ後の確認事項

### 認証テスト

```bash
# サインインページにアクセス
open https://your-domain.com/signin

# 以下を手動で確認:
# 1. メール/パスワードでログイン → 成功
# 2. Google でログイン → 成功
# 3. LINE でログイン → 成功
# 4. ログイン後、ダッシュボードに遷移 → 成功
```

### エラー監視確認 (Sentry設定時)

```bash
# Sentry Dashboard でエラーが記録されているか確認
# https://sentry.io/<org>/<project>/issues/
```

### パフォーマンス確認

```bash
# Vercel Analytics
# https://vercel.com/<project>/analytics

# Core Web Vitals をチェック:
# - LCP < 2.5s
# - FID < 100ms
# - CLS < 0.1
```

---

## 🔐 セキュリティ注意事項

### ⚠️ 重要

1. **絶対に `.env.local` や `.env.production` をGitにコミットしない**
   - `.gitignore` に追加されていることを確認

2. **NEXTAUTH_SECRET は本番環境専用の新しい値を生成**
   - 開発環境と同じ値を使用しない

3. **Stripe は本番環境キー (sk_live_*) を使用**
   - テストキー (sk_test_*) は使用しない

4. **Google/LINE OAuth は本番URLのみ登録**
   - localhost URL は削除 or 別のクライアントIDを使用

5. **DATABASE_URL にパスワードが含まれる**
   - 環境変数として安全に管理

---

## 📚 関連ドキュメント

- [Google OAuth 設定ガイド](docs/oauth/OAUTH_SETUP_GUIDE.md)
- [Stripe Webhook 設定](docs/PRODUCTION_CHECKLIST.md)
- [Sentry 設定ガイド](https://docs.sentry.io/platforms/javascript/guides/nextjs/)
- [Vercel 環境変数ガイド](https://vercel.com/docs/projects/environment-variables)

---

**次のステップ:**

1. 本番ドメインを決定
2. 環境変数を生成・設定
3. `npm run build` でローカルビルドテスト
4. Vercel にデプロイ
5. 本番環境で動作確認

---

**作成日**: 2025-10-19
