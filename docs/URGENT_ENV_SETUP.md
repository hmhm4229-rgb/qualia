# 🚨 緊急: Vercel環境変数の設定が必要

**現状**: Vercel に環境変数が**一切設定されていません**
**影響**: OAuth認証（GitHub/Google）が動作しません
**対応**: 以下の環境変数を早急に設定してください

---

## ⚠️ 現在の問題

```bash
$ vercel env ls
> No Environment Variables found for qualia2/qualia
```

**これが原因で:**
- GitHub OAuth が動作しない（`GITHUB_CLIENT_ID` 未設定）
- Google OAuth が動作しない（`GOOGLE_CLIENT_ID` 未設定）
- データベース接続ができない（`DATABASE_URL` 未設定）
- 認証システム全体が動作しない（`AUTH_SECRET` 未設定）

---

## 🔥 最優先で設定すべき環境変数

### 方法1: Vercel Dashboard (推奨)

1. https://vercel.com/qualia2/qualia にアクセス
2. **Settings** → **Environment Variables**
3. 以下を **Production** 環境に追加:

```env
# ===== 必須: Auth.js 基本設定 =====
AUTH_URL=https://app.qualia-learning.org
AUTH_TRUST_HOST=true
AUTH_SECRET=（32文字以上のランダム文字列 - 下記コマンドで生成）

# AUTH_SECRET の生成:
# openssl rand -base64 32
# または
# node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"

# ===== 必須: データベース =====
$1=<REDACTED>public

# ローカル開発では SQLite でOKですが、本番では PostgreSQL が必須です
# Vercel Postgres / Supabase / Neon / Railway などから取得してください

# ===== オプション: GitHub OAuth =====
GITHUB_CLIENT_ID=（GitHubで発行したClient ID）
GITHUB_CLIENT_SECRET=（GitHubで発行したClient Secret）

# GitHub OAuth App の作成:
# https://github.com/settings/developers → New OAuth App
# Callback URL: https://app.qualia-learning.org/api/auth/callback/github

# ===== オプション: Google OAuth =====
GOOGLE_CLIENT_ID=（Googleで発行したClient ID）
GOOGLE_CLIENT_SECRET=（Googleで発行したClient Secret）

# Google OAuth の作成:
# https://console.cloud.google.com/ → 認証情報 → OAuth クライアントID
# リダイレクトURI: https://app.qualia-learning.org/api/auth/callback/google
```

### 方法2: Vercel CLI

```bash
# AUTH_SECRET を設定
vercel env add AUTH_SECRET production
# プロンプトに従って値を入力（openssl rand -base64 32 で生成）

# AUTH_URL を設定
vercel env add AUTH_URL production
# 値: https://app.qualia-learning.org

# AUTH_TRUST_HOST を設定
vercel env add AUTH_TRUST_HOST production
# 値: true

# DATABASE_URL を設定
vercel env add DATABASE_URL production
# PostgreSQL の接続文字列を入力

# GitHub OAuth (オプション)
vercel env add GITHUB_CLIENT_ID production
vercel env add GITHUB_CLIENT_SECRET production

# Google OAuth (オプション)
vercel env add GOOGLE_CLIENT_ID production
vercel env add GOOGLE_CLIENT_SECRET production
```

---

## 📋 完全な環境変数リスト

以下は、完全に動作するために必要な**すべての**環境変数です。

### 最低限必須（これがないと動作しません）

```env
AUTH_URL=https://app.qualia-learning.org
AUTH_TRUST_HOST=true
AUTH_SECRET=（ランダム32文字以上）
DATABASE_URL=postgresql://...
```

### OAuth プロバイダ（使用する場合）

```env
# GitHub
GITHUB_CLIENT_ID=
GITHUB_CLIENT_SECRET=

# Google
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=

# Apple（未実装）
APPLE_CLIENT_ID=
APPLE_TEAM_ID=
APPLE_KEY_ID=
APPLE_PRIVATE_KEY=

# Twitter/X（未実装）
TWITTER_CLIENT_ID=
TWITTER_CLIENT_SECRET=

# LINE（未実装）
LINE_CLIENT_ID=
LINE_CLIENT_SECRET=

# Discord（未実装）
DISCORD_CLIENT_ID=
DISCORD_CLIENT_SECRET=
```

### その他のサービス（オプション）

```env
# メール送信（Resend）
RESEND_API_KEY=re_YuCFnqdg_64g9R4S3XaFnJuhqore3Tqc4
MAIL_FROM=noreply@qualia-learning.org
MAIL_TO_ADMIN=qualia.sikaku@gmail.com

# Rate Limiting（Upstash Redis）
UPSTASH_REDIS_REST_URL=
UPSTASH_REDIS_REST_TOKEN=

# 決済（Stripe）
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=
STRIPE_SECRET_KEY=
STRIPE_WEBHOOK_SECRET=
STRIPE_PRICE_LIGHT=
STRIPE_PRICE_PRO=

# AI機能（OpenAI）
OPENAI_API_KEY=

# 使用制限
FREE_DAILY_LIMIT=10
LIGHT_DAILY_LIMIT=100
```

---

## 🔧 設定後の確認手順

### 1. 環境変数が追加されたか確認

```bash
vercel env ls
```

**期待される出力:**
```
Environment Variables for qualia2/qualia

  NAME              VALUE       ENVIRONMENTS  UPDATED
  AUTH_URL          ***         Production    Just now
  AUTH_SECRET       ***         Production    Just now
  DATABASE_URL      ***         Production    Just now
  ...
```

### 2. 再デプロイ

環境変数を追加/変更した後は**必ず再デプロイ**が必要です：

```bash
vercel --prod
```

または Vercel Dashboard → Deployments → 最新のデプロイ → **"..."** → **Redeploy**

### 3. 動作確認

1. https://app.qualia-learning.org/signin にアクセス
2. 「GitHub」または「Google」ボタンをクリック
3. 各プロバイダの認証画面に遷移することを確認
4. 認証完了後、`/dashboard` にリダイレクトされることを確認

### 4. エラーログの確認

もしエラーが発生した場合:
1. Vercel Dashboard → Deployments → 該当デプロイ → **Runtime Logs**
2. エラーメッセージを確認
3. 不足している環境変数がないか確認

---

## 🚨 よくあるエラーと対処法

### エラー: "Missing environment variable: AUTH_SECRET"

**原因**: `AUTH_SECRET` が設定されていない

**対処**:
```bash
# ランダム文字列を生成
openssl rand -base64 32

# Vercelに設定
vercel env add AUTH_SECRET production
# 上記で生成した文字列を貼り付け
```

### エラー: "Client not found" / "Invalid client"

**原因**: OAuth プロバイダの Client ID/Secret が設定されていない、または間違っている

**対処**:
1. GitHub/Google のコンソールで Client ID/Secret を確認
2. Vercel に正しい値を設定
3. 再デプロイ

### エラー: "Redirect URI mismatch"

**原因**: プロバイダコンソールに登録したCallback URLが間違っている

**対処**:
1. GitHub: https://github.com/settings/developers
2. Google: https://console.cloud.google.com/
3. 以下のCallback URLが正しく登録されているか確認:
   ```
   https://app.qualia-learning.org/api/auth/callback/github
   https://app.qualia-learning.org/api/auth/callback/google
   ```

### エラー: "Database connection failed"

**原因**: `DATABASE_URL` が設定されていない、または間違っている

**対処**:
1. PostgreSQL データベースを用意（Vercel Postgres / Supabase / Neon など）
2. 接続文字列を取得
3. Vercel に設定:
   ```bash
   vercel env add DATABASE_URL production
   ```
4. Prisma migration を実行:
   ```bash
   npx prisma migrate deploy
   ```

---

## 📞 次のステップ

### 最優先（今すぐ実施）

1. ✅ **AUTH_SECRET を生成して設定**
   ```bash
   openssl rand -base64 32
   vercel env add AUTH_SECRET production
   ```

2. ✅ **AUTH_URL と AUTH_TRUST_HOST を設定**
   ```bash
   vercel env add AUTH_URL production
   # 値: https://app.qualia-learning.org

   vercel env add AUTH_TRUST_HOST production
   # 値: true
   ```

3. ✅ **DATABASE_URL を設定**
   - PostgreSQL データベースを用意
   - 接続文字列を Vercel に設定

4. ✅ **再デプロイ**
   ```bash
   vercel --prod
   ```

5. ✅ **動作確認**
   - https://app.qualia-learning.org/signin にアクセス
   - ログインを試す

### 次のステップ（OAuth を有効化する場合）

1. GitHub OAuth App を作成（まだの場合）
2. Google OAuth クライアントを作成（まだの場合）
3. Client ID/Secret を Vercel に設定
4. 再デプロイ
5. OAuth ボタンをクリックしてテスト

---

## 📚 参考ドキュメント

- **[OAUTH_SETUP_GUIDE.md](./OAUTH_SETUP_GUIDE.md)** - 完全なOAuthセットアップガイド
- **[AUTH_STATUS.md](./AUTH_STATUS.md)** - 現在の認証実装状況
- **[.env.example](../.env.example)** - 環境変数テンプレート

---

**作成日**: 2025-10-17
**優先度**: 🚨 **最優先**
**ステータス**: ⏳ 環境変数設定待ち
