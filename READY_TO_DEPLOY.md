# ✅ Qualia - デプロイ準備完了

**日付**: 2025-10-16
**ステータス**: ✅ READY TO DEPLOY

---

## 📊 現在の状態

### Git ✅
- **ブランチ**: `master` (→ `main` に変更予定)
- **コミット数**: 5 commits
- **リモート**: 未設定（GitHub に接続待ち）
- **変更ファイル**: 11 modified + 100+ untracked
- **機密情報**: ✅ `.env` はコミット対象外（`.gitignore` で除外）

### コード準備 ✅
- **Next.js**: 15.5.4
- **TypeScript**: 5.7.2
- **Auth.js**: v5 (Credentials + GitHub + Google OAuth)
- **PostgreSQL**: Prisma ORM
- **Stripe**: Light/Pro プラン対応
- **Resend**: Email integration (API key: `re_YuCFnqdg_64g9R4S3XaFnJuhqore3Tqc4`)
- **Upstash**: Redis rate limiting (60 req/min)
- **Sentry**: Error monitoring
- **PWA**: Offline support
- **Questions**: 1,124問（乙種第4類危険物取扱者試験）

### ドキュメント ✅
- [DEPLOYMENT_STEPS.md](docs/DEPLOYMENT_STEPS.md) - 完全な手順書
- [DEPLOY_QUICK_START.md](docs/DEPLOY_QUICK_START.md) - クイックスタート
- [GITHUB_VERCEL_SETUP.md](docs/GITHUB_VERCEL_SETUP.md) - 詳細ガイド
- [RESEND_PRODUCTION_SETUP.md](docs/RESEND_PRODUCTION_SETUP.md) - Email 設定
- [PRODUCTION_READINESS.md](docs/PRODUCTION_READINESS.md) - 本番準備チェックリスト

---

## 🚀 次のアクション（3ステップ）

### 1️⃣ GitHub にリポジトリを作成

1. https://github.com/new にアクセス
2. リポジトリ情報を入力:
   ```
   Repository name: qualia
   Visibility: Private
   ```
3. ⚠️ README、.gitignore、license は**すべてチェックしない**
4. **Create repository** をクリック

---

### 2️⃣ コマンドを実行（コピペ可）

**⚠️ 重要**: 以下のプレースホルダーを実際の値に置換してください:
- `<YOUR_GH_USER>` → あなたの GitHub ユーザー名
- `<REPO_NAME>` → リポジトリ名（例: `qualia`）

```bash
# プロジェクト直下にいることを確認
cd c:\Users\PC_User\qualia

# すべてをステージング & コミット
git add .
git commit -m "chore: initial commit (qualia production setup)"

# ブランチを main に変更
git branch -M main

# GitHub リポジトリを追加
git remote add origin https://github.com/<YOUR_GH_USER>/<REPO_NAME>.git

# GitHub にプッシュ
git push -u origin main

# 確認
git remote -v
```

**認証が求められた場合**:
- Username: GitHub ユーザー名
- Password: Personal Access Token (PAT) を使用
  - 作成: https://github.com/settings/tokens/new
  - 権限: `repo` にチェック

---

### 3️⃣ Vercel と連携

```bash
# Vercel CLI をインストール（未インストールの場合）
npm i -g vercel

# Vercel にログイン
vercel login

# 現在のユーザーを確認
vercel whoami

# プロジェクトをリンク
vercel link
# → 既存プロジェクトを選択

# 本番デプロイ
vercel --prod
```

---

## 📋 Vercel 設定（Web UI）

### ドメイン設定

1. Vercel Dashboard → プロジェクト → **Settings** → **Domains**
2. **Add** → `app.qualia-learning.org`
3. Cloudflare で CNAME レコードを追加:
   ```
   Type:   CNAME
   Name:   app
   Target: <Vercel が表示する xxx.vercel-dns.com>
   Proxy:  DNS only（灰色の雲）
   ```

### 環境変数設定（最低限必須）

**Settings** → **Environment Variables** で以下を追加:

```env
# Application
NEXT_PUBLIC_APP_URL=https://app.qualia-learning.org
NEXTAUTH_URL=https://app.qualia-learning.org

# Auth
AUTH_SECRET=<openssl rand -base64 32 で生成>

# Database (PostgreSQL)
$1=<REDACTED>public
$1=<REDACTED>public

# Redis (Rate Limiting)
UPSTASH_REDIS_REST_URL=https://...upstash.io
UPSTASH_REDIS_REST_TOKEN=<your-token>

# Resend (Email)
RESEND_API_KEY=re_YuCFnqdg_64g9R4S3XaFnJuhqore3Tqc4
MAIL_FROM=noreply@qualia-learning.org
MAIL_TO_ADMIN=qualia.sikaku@gmail.com

# Stripe (Payment)
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_live_xxx
STRIPE_SECRET_KEY=sk_live_xxx
STRIPE_WEBHOOK_SECRET=whsec_xxx
STRIPE_PRICE_LIGHT=price_xxx
STRIPE_PRICE_PRO=price_yyy
```

**AUTH_SECRET の生成**:
```bash
openssl rand -base64 32
```

---

## ✅ デプロイ完了チェックリスト

### GitHub ✅
- [ ] GitHub に新規リポジトリを作成
- [ ] ローカルから GitHub にプッシュ
- [ ] GitHub でコードを確認（`.env` がコミットされていないこと）

### Vercel ✅
- [ ] Vercel にログイン
- [ ] プロジェクトをリンク (`vercel link`)
- [ ] ドメインを設定 (`app.qualia-learning.org`)
- [ ] Cloudflare で DNS レコードを追加
- [ ] 環境変数を設定（最低15個）
- [ ] 本番デプロイ完了 (`vercel --prod`)

### OAuth ✅
- [ ] GitHub OAuth App にコールバック URL を追加
  - `https://app.qualia-learning.org/api/auth/callback/github`
- [ ] Google OAuth にリダイレクト URI を追加
  - `https://app.qualia-learning.org/api/auth/callback/google`

### 動作確認 ✅
- [ ] トップページが表示される (`https://app.qualia-learning.org`)
- [ ] ログインページが表示される (`/signin`)
- [ ] Credentials / GitHub / Google でログインできる
- [ ] ドリル画面で問題が読み込まれる (`/drill`)
- [ ] お問い合わせフォームが動作する (`/contact`)
- [ ] メールが送信される（自動返信 + 管理者通知）
- [ ] Rate limiting が動作する（60 req/min で 429）
- [ ] Sentry でエラーが記録される

---

## 📚 詳細ドキュメント

各ステップの詳細は以下のドキュメントを参照:

1. **[DEPLOYMENT_STEPS.md](docs/DEPLOYMENT_STEPS.md)**
   - 完全な手順書
   - スクリーンショット付き
   - トラブルシューティング

2. **[DEPLOY_QUICK_START.md](docs/DEPLOY_QUICK_START.md)**
   - 最速デプロイ手順（10分）
   - 必須コマンドのみ

3. **[GITHUB_VERCEL_SETUP.md](docs/GITHUB_VERCEL_SETUP.md)**
   - GitHub と Vercel の連携方法
   - 環境変数の詳細

4. **[RESEND_PRODUCTION_SETUP.md](docs/RESEND_PRODUCTION_SETUP.md)**
   - Email 設定の詳細
   - テスト手順

---

## 🔧 よくあるエラー

### Git push 失敗（認証エラー）

**エラー**:
```
remote: Support for password authentication was removed
```

**解決**:
1. Personal Access Token (PAT) を作成: https://github.com/settings/tokens/new
2. 権限: `repo` にチェック
3. Git push 時、Password に PAT を入力

---

### Vercel ビルド失敗

**エラー**:
```
Error: Environment variable not found: DATABASE_URL
```

**解決**:
1. Vercel Dashboard → Settings → Environment Variables
2. 不足している環境変数を追加
3. **Redeploy** をクリック

---

### メール送信失敗（401）

**エラー**:
```
[Mail] Resend API error: 401 Unauthorized
```

**解決**:
1. `RESEND_API_KEY` が正しく設定されているか確認
2. Vercel で環境変数更新後、Redeploy が必要

---

## 🎯 準備完了！

すべての準備が整いました。上記のステップに従って、GitHub にコードをプッシュし、Vercel にデプロイしてください。

**推定所要時間**: 約15分

---

**作成日**: 2025-10-16
**作成者**: Claude Code
**ステータス**: ✅ READY TO DEPLOY
