# ⚡ クイックOAuthセットアップガイド

**前提**: NextAuth v5, Vercel プロジェクト `qualia`, カスタムドメイン `https://app.qualia-learning.org`

---

## 🚀 自動セットアップスクリプト

```bash
# Linux/Mac
bash scripts/setup-env.sh

# Windows PowerShell
powershell -ExecutionPolicy Bypass -File scripts\setup-env.ps1
```

---

## 📋 手動セットアップ手順

### 【0. 事前チェック】（1回だけ）

#### A) ベース環境変数（必須）

```bash
# AUTH_SECRET を生成
openssl rand -base64 32

# Vercel に追加
vercel env add AUTH_SECRET production
# ↑ 生成した文字列を貼り付け

vercel env add AUTH_URL production
# 値: https://app.qualia-learning.org

vercel env add AUTH_TRUST_HOST production
# 値: true
```

#### B) データベース（必須）

```bash
vercel env add DATABASE_URL production
# PostgreSQL 接続文字列を貼り付け
# 例: postgresql://user:pass@host:5432/db?schema=public
```

#### C) デプロイ

```bash
vercel --prod
```

---

## 【1. GitHub OAuth】

### GitHub 側の設定

1. https://github.com/settings/developers → **New OAuth App**
2. **Homepage URL**: `https://app.qualia-learning.org`
3. **Authorization callback URL**: `https://app.qualia-learning.org/api/auth/callback/github`

### Vercel に追加

```bash
vercel env add GITHUB_CLIENT_ID production
# Client ID を貼り付け

vercel env add GITHUB_CLIENT_SECRET production
# Client Secret を貼り付け
```

---

## 【2. Google OAuth】

### Google Cloud Console で設定

1. https://console.cloud.google.com/ → **認証情報** → **OAuth 2.0 クライアント ID**
2. アプリケーションの種類: **Webアプリケーション**
3. **承認済みのリダイレクト URI**: `https://app.qualia-learning.org/api/auth/callback/google`
4. スコープ: `openid`, `email`, `profile`（デフォルト）

### Vercel に追加

```bash
vercel env add GOOGLE_CLIENT_ID production
# Client ID を貼り付け

vercel env add GOOGLE_CLIENT_SECRET production
# Client Secret を貼り付け
```

---

## 【3. Apple Sign In】

### Apple Developer で設定

1. https://developer.apple.com/ → **Identifiers** → **Services IDs** 作成
2. **Identifier**: `com.qualia-learning.web`（任意）
3. **Return URLs**: `https://app.qualia-learning.org/api/auth/callback/apple`
4. **Keys** → Sign In with Apple キー作成 → `.p8` ダウンロード

### Vercel に追加

```bash
vercel env add APPLE_CLIENT_ID production
# Services ID（例: com.qualia-learning.web）

vercel env add APPLE_TEAM_ID production
# Team ID（10文字）

vercel env add APPLE_KEY_ID production
# Key ID（10文字）

vercel env add APPLE_PRIVATE_KEY production
# .p8 ファイルの中身をそのまま貼り付け
```

---

## 【4. Twitter/X OAuth 2.0】

### Twitter Developer Portal で設定

1. https://developer.twitter.com/ → **Project** → **App**
2. **User authentication settings** → **OAuth 2.0** 有効化
3. **Type**: Web App
4. **Callback URL**: `https://app.qualia-learning.org/api/auth/callback/twitter`
5. **Scopes**: `tweet.read`, `users.read`, `offline.access`

### Vercel に追加

```bash
vercel env add TWITTER_CLIENT_ID production
# OAuth 2.0 Client ID

vercel env add TWITTER_CLIENT_SECRET production
# OAuth 2.0 Client Secret
```

---

## 【5. LINE Login】

### LINE Developers で設定

1. https://developers.line.biz/ → **プロバイダー** → **チャンネル作成**
2. チャネルの種類: **LINE Login**
3. **Callback URL**: `https://app.qualia-learning.org/api/auth/callback/line`
4. **OpenID Connect**: 有効化
5. **スコープ**: `openid`, `profile`（メールが必要なら `email` も追加）

### Vercel に追加

```bash
vercel env add LINE_CLIENT_ID production
# Channel ID

vercel env add LINE_CLIENT_SECRET production
# Channel secret
```

---

## 【6. Discord OAuth】

### Discord Developer Portal で設定

1. https://discord.com/developers/applications → **New Application**
2. **OAuth2** → **Redirects** 追加: `https://app.qualia-learning.org/api/auth/callback/discord`
3. **Scopes**: `identify`, `email`

### Vercel に追加

```bash
vercel env add DISCORD_CLIENT_ID production
# Application ID

vercel env add DISCORD_CLIENT_SECRET production
# Client Secret
```

---

## 【7. まとめて再デプロイ】

```bash
vercel --prod
```

---

## 【8. 動作確認】

1. **サインインページにアクセス**
   ```
   https://app.qualia-learning.org/signin
   ```

2. **各プロバイダボタンをクリック**
   - GitHub
   - Google
   - Apple（実装済みの場合）
   - Twitter/X（実装済みの場合）
   - LINE（実装済みの場合）
   - Discord（実装済みの場合）

3. **認証フロー確認**
   - プロバイダの認証画面に遷移
   - 認証完了後、`/dashboard` にリダイレクト

---

## 🐛 トラブルシューティング

### ❌ Callback/Redirect URL mismatch

**原因**: プロバイダ側のCallback URLが正確ではない

**確認**:
```
https://app.qualia-learning.org/api/auth/callback/{provider}
```
- 末尾にスラッシュ `/` がない
- `http` ではなく `https`
- ドメインが正確

---

### ❌ Vercel 環境変数を追加後にデプロイしていない

**対処**:
```bash
vercel --prod
```

環境変数の追加/変更後は**必ず再デプロイ**が必要です。

---

### ❌ Apple の APPLE_PRIVATE_KEY が不完全

**確認**:
- `-----BEGIN PRIVATE KEY-----` から始まる
- `-----END PRIVATE KEY-----` で終わる
- 1文字も欠けていない
- 余計な空白がない

**対処**: `.p8` ファイルを開き直して、全内容をコピー＆ペースト

---

### ❌ Twitter が OAuth 1.0 のキーになっている

**確認**: Twitter Developer Portal で**OAuth 2.0** のClient ID/Secretを使用

**対処**: OAuth 2.0の設定を確認し、正しいキーを使用

---

### ❌ Google OAuth 同意画面が「テスト中」

**対処**:
- 公開するか
- テストユーザーに自分のアカウントを追加

---

### ❌ /register が 404

**対処（いずれか）**:
1. UI のリンク先を `/signin` に統一
2. `next.config.ts` で `/register` → `/signin` へリダイレクト（既に設定済み）
3. `/register` ページを実装して `signIn()` に繋ぐ

**現状**: 既に `/register` → `/signin` へ307リダイレクト設定済み

---

## 🔒 セキュリティチェック

### ✅ 最終確認項目

- [ ] HTTPS 強制リダイレクト（Cloudflare 等の「常時SSL」有効）
- [ ] Set-Cookie に `Secure`, `HttpOnly`, `SameSite=Lax` が付与
- [ ] セキュリティヘッダー有効:
  - `X-Frame-Options: DENY`
  - `X-Content-Type-Options: nosniff`
  - `Strict-Transport-Security: max-age=63072000`

### セキュリティヘッダー確認

```bash
curl -I https://app.qualia-learning.org
```

---

## 📊 現在の実装状況

### ✅ 実装済みプロバイダ

- **Credentials** (メール/パスワード) - `auth.ts:25-48`
- **GitHub** - `auth.ts:49-52`, UI: `signin/page.tsx:106`
- **Google** - `auth.ts:53-56`, UI: `signin/page.tsx:113`

### 🔜 未実装（コード追加が必要）

以下を使用する場合は、`src/auth.ts` にプロバイダを追加してください：

- Apple
- Twitter/X
- LINE
- Discord

**実装方法**: [AUTH_STATUS.md](./AUTH_STATUS.md) の Phase 1 を参照

---

## 📚 参考ドキュメント

- **[OAUTH_SETUP_GUIDE.md](./OAUTH_SETUP_GUIDE.md)** - 完全なセットアップガイド
- **[AUTH_STATUS.md](./AUTH_STATUS.md)** - 実装状況レポート
- **[URGENT_ENV_SETUP.md](./URGENT_ENV_SETUP.md)** - 環境変数緊急設定ガイド
- **[.env.example](../.env.example)** - 環境変数テンプレート

---

## 🎯 Callback URL 一覧（コピペ用）

```
https://app.qualia-learning.org/api/auth/callback/github
https://app.qualia-learning.org/api/auth/callback/google
https://app.qualia-learning.org/api/auth/callback/apple
https://app.qualia-learning.org/api/auth/callback/twitter
https://app.qualia-learning.org/api/auth/callback/line
https://app.qualia-learning.org/api/auth/callback/discord
```

---

**作成日**: 2025-10-17
**更新日**: 2025-10-17
**ステータス**: ✅ Ready for setup
