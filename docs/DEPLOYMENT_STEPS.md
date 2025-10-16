# Qualia 本番デプロイ手順書

**実行日**: 2025-10-16
**ステータス**: Ready to deploy

---

## 📋 デプロイ前チェックリスト

### コード準備 ✅
- [x] `.gitignore` 更新済み（`.env*` 除外）
- [x] `.env.example` 準備完了
- [x] 本番対応コード完成（Auth.js v5, PostgreSQL, Sentry, etc）
- [x] Resend API key 検証済み
- [x] ドキュメント作成完了

### アカウント準備 ⏳
- [ ] GitHub アカウント準備完了
- [ ] Vercel アカウント準備完了
- [ ] GitHub Personal Access Token 取得済み（必要な場合）

---

## 🚀 デプロイ手順

### ステップ 1: GitHub リポジトリ作成と接続

#### 1-1. GitHub で新規リポジトリを作成

1. https://github.com/new にアクセス
2. リポジトリ情報を入力:
   ```
   Repository name: qualia
   Description: Qualia - 乙種第4類危険物取扱者試験対策アプリ
   Visibility: Private (推奨)

   ⚠️ 重要: 以下すべてチェックしない
   [ ] Add a README file
   [ ] Add .gitignore
   [ ] Choose a license
   ```
3. **Create repository** をクリック

#### 1-2. ローカルから GitHub に接続

**⚠️ 重要**: `<YOUR_GH_USER>` と `<REPO_NAME>` を実際の値に置換してください

例:
- `<YOUR_GH_USER>` → `your-username`
- `<REPO_NAME>` → `qualia`

**実行コマンド**:

```bash
# プロジェクト直下にいることを確認
cd c:\Users\PC_User\qualia

# すべてのファイルをステージング
git add .

# コミット作成
git commit -m "chore: initial commit (qualia production setup)

- Next.js 15.5.4 with TypeScript, App Router
- Auth.js v5 (Credentials + GitHub + Google OAuth)
- PostgreSQL with Prisma ORM
- Stripe payment integration (Light/Pro plans)
- Resend email integration (contact form)
- Upstash Redis rate limiting (60 req/min)
- Sentry error monitoring (client/server/edge)
- PWA support (offline, installable)
- 1,124 questions for 乙種第4類危険物取扱者試験
- Dark theme with WCAG AA contrast
- Responsive design (mobile-first)

Features:
- Drill mode with filters (tags, difficulty, weakness)
- Mock exam mode with time tracking
- Answer history and analytics
- Weakness analysis and recommendations
- Mission system (daily goals)
- Flashcard review
- AI-powered explanations (PRO)
- Usage tracking and limits
- Admin panel for question management

Security:
- Rate limiting on all API endpoints
- Security headers (HSTS, X-Frame-Options, CSP)
- CSRF protection (Auth.js)
- Input validation with Zod
- Structured logging with Pino
- Error monitoring with Sentry

🤖 Generated with [Claude Code](https://claude.com/claude-code)

Co-Authored-By: Claude <noreply@anthropic.com>"

# ブランチ名を main に変更
git branch -M main

# GitHub リポジトリを remote に追加
git remote add origin https://github.com/<YOUR_GH_USER>/<REPO_NAME>.git

# GitHub にプッシュ
git push -u origin main
```

**認証が求められた場合**:
- **Username**: GitHub ユーザー名
- **Password**: Personal Access Token (PAT) を使用
  - PAT 作成: https://github.com/settings/tokens/new
  - 権限: `repo` にチェック
  - 有効期限: 90 days 以上を推奨

#### 1-3. 確認

```bash
# リモートが正しく設定されたか確認
git remote -v
```

**期待される出力**:
```
origin  https://github.com/<YOUR_GH_USER>/<REPO_NAME>.git (fetch)
origin  https://github.com/<YOUR_GH_USER>/<REPO_NAME>.git (push)
```

**GitHub でコードを確認**:
- URL: https://github.com/<YOUR_GH_USER>/<REPO_NAME>
- ✅ すべてのファイルがプッシュされている
- ✅ `.env.example` が存在する
- ✅ `.env` や `.env.local` は**存在しない**
- ✅ コミット履歴が表示される

---

### ステップ 2: Vercel プロジェクトと GitHub を接続

#### 2-1. Vercel にログイン

1. https://vercel.com/login にアクセス
2. GitHub アカウントでログイン（推奨）

#### 2-2. Vercel で既存プロジェクトを確認

1. https://vercel.com/dashboard にアクセス
2. 既存の Qualia プロジェクトがあるか確認
3. プロジェクト名をメモ（例: `qualia-app` または `qualia`）

#### 2-3. 既存プロジェクトに GitHub リポジトリを接続

1. 対象プロジェクトを開く
2. **Settings** → **Git** をクリック
3. **Connect Git Repository** をクリック
4. さっき作った GitHub リポジトリを選択:
   ```
   <YOUR_GH_USER>/<REPO_NAME>
   ```
5. **Connect** をクリック

**接続後の動作**:
- 以後、`git push` するたびに自動デプロイ
- `main` ブランチ → **Production** デプロイ
- 他のブランチ → **Preview** デプロイ

#### 2-4. ローカルと Vercel プロジェクトをリンク（CLI）

```bash
# Vercel CLI をインストール（未インストールの場合）
npm i -g vercel

# Vercel にログイン
vercel login

# 現在のユーザーを確認
vercel whoami

# プロジェクトをリンク
vercel link
```

**対話形式の質問**:
1. **Set up and deploy "c:\Users\PC_User\qualia"?** → `Y`
2. **Which scope?** → 自分の username/team を選択
3. **Link to existing project?** → `Y`
4. **What's your existing project's name?** → 既存プロジェクト名を入力（例: `qualia`）

**成功メッセージ**:
```
✅  Linked to <your-username>/qualia (created .vercel and added it to .gitignore)
```

---

### ステップ 3: 本番ドメインを設定

#### 3-1. Vercel でドメインを追加

1. Vercel Dashboard → プロジェクト → **Settings** → **Domains**
2. **Add** をクリック
3. ドメイン名を入力:
   ```
   app.qualia-learning.org
   ```
4. **Add** をクリック

#### 3-2. Cloudflare で DNS レコードを追加

1. Cloudflare にログイン: https://dash.cloudflare.com/
2. ドメイン `qualia-learning.org` を選択
3. **DNS** → **Records** → **Add record** をクリック
4. レコードを追加:
   ```
   Type:    CNAME
   Name:    app
   Target:  <Vercel が表示する xxx.vercel-dns.com>
   TTL:     Auto
   Proxy:   DNS only（灰色の雲アイコン）
   ```
5. **Save** をクリック

#### 3-3. Vercel で確認

1. Vercel の Domains ページに戻る
2. `app.qualia-learning.org` が **Verified** になるまで待つ（数分〜数時間）
3. **Verified** になったら、**Set as Primary** をクリック（オプション）

---

### ステップ 4: 環境変数を設定

#### 4-1. AUTH_SECRET を生成

**Windows (Git Bash or WSL)**:
```bash
openssl rand -base64 32
```

**または Node.js**:
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

生成された文字列をメモ（例: `abc123xyz789...`）

#### 4-2. Vercel Dashboard で環境変数を追加

1. Vercel Dashboard → プロジェクト → **Settings** → **Environment Variables**
2. 以下の環境変数を1つずつ追加:

**必須の環境変数**:

| Key | Value | Environment |
|-----|-------|-------------|
| `NEXT_PUBLIC_APP_URL` | `https://app.qualia-learning.org` | Production, Preview, Development |
| `NEXTAUTH_URL` | `https://app.qualia-learning.org` | Production, Preview, Development |
| `AUTH_SECRET` | `<openssl rand -base64 32 の結果>` | Production, Preview, Development |
| `DATABASE_URL` | `postgresql://USER:PASSWORD@HOST:PORT/DB?schema=public` | Production |
| `DIRECT_URL` | `postgresql://USER:PASSWORD@HOST:PORT/DB?schema=public` | Production |
| `UPSTASH_REDIS_REST_URL` | `https://...upstash.io` | Production |
| `UPSTASH_REDIS_REST_TOKEN` | `<your-token>` | Production |
| `RESEND_API_KEY` | `re_YuCFnqdg_64g9R4S3XaFnJuhqore3Tqc4` | Production |
| `MAIL_FROM` | `noreply@qualia-learning.org` | Production |
| `MAIL_TO_ADMIN` | `qualia.sikaku@gmail.com` | Production |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | `pk_live_xxx` | Production |
| `STRIPE_SECRET_KEY` | `sk_live_xxx` | Production |
| `STRIPE_WEBHOOK_SECRET` | `whsec_xxx` | Production |
| `STRIPE_PRICE_LIGHT` | `price_xxx` | Production |
| `STRIPE_PRICE_PRO` | `price_yyy` | Production |

**推奨の環境変数**:

| Key | Value | Environment |
|-----|-------|-------------|
| `SENTRY_DSN` | `https://...@sentry.io/...` | Production |
| `NEXT_PUBLIC_SENTRY_DSN` | `https://...@sentry.io/...` | Production |
| `SENTRY_ORG` | `your-org` | Production |
| `SENTRY_PROJECT` | `qualia` | Production |
| `GITHUB_CLIENT_ID` | `<GitHub OAuth App Client ID>` | Production |
| `GITHUB_CLIENT_SECRET` | `<GitHub OAuth App Client Secret>` | Production |
| `GOOGLE_CLIENT_ID` | `<Google OAuth Client ID>` | Production |
| `GOOGLE_CLIENT_SECRET` | `<Google OAuth Client Secret>` | Production |
| `OPENAI_API_KEY` | `sk-proj-xxx` | Production |

**各環境変数を追加後、Save をクリック**

#### 4-3. 環境変数の確認

```bash
# CLI で確認
vercel env ls
```

---

### ステップ 5: OAuth 設定（GitHub と Google）

#### 5-1. GitHub OAuth App を更新

1. GitHub → **Settings** → **Developer settings** → **OAuth Apps**
2. 該当の OAuth App を選択
3. **Authorization callback URL** に追加:
   ```
   https://app.qualia-learning.org/api/auth/callback/github
   ```
4. **Update application** をクリック

#### 5-2. Google OAuth を更新

1. Google Cloud Console: https://console.cloud.google.com/
2. プロジェクトを選択
3. **APIs & Services** → **Credentials**
4. OAuth 2.0 Client ID を選択
5. **Authorized redirect URIs** に追加:
   ```
   https://app.qualia-learning.org/api/auth/callback/google
   ```
6. **Save** をクリック

---

### ステップ 6: デプロイと確認

#### 6-1. 本番デプロイ

**方法1: Git push（推奨）**
```bash
# すでに GitHub に接続済みなので、push するだけで自動デプロイ
git push origin main
```

**方法2: Vercel CLI**
```bash
vercel --prod
```

#### 6-2. デプロイ状況を確認

1. Vercel Dashboard → プロジェクト → **Deployments**
2. 最新のデプロイメントをクリック
3. **Building** → **Deploying** → **Ready** の順に進む
4. **Visit** をクリックして本番 URL にアクセス

#### 6-3. スモークテスト（本番URL）

**トップページ**:
```
https://app.qualia-learning.org
```
- [ ] ページが正常に表示される
- [ ] ダークモード切り替えが動作する
- [ ] レスポンシブデザインが動作する（モバイル表示確認）

**ログインページ**:
```
https://app.qualia-learning.org/signin
```
- [ ] ページが表示される
- [ ] Credentials ログインフォームが表示される
- [ ] GitHub ボタンが表示される
- [ ] Google ボタンが表示される

**ログインテスト**:
1. Credentials でログイン → `/dashboard` に遷移するか確認
2. GitHub OAuth でログイン → `/dashboard` に遷移するか確認
3. Google OAuth でログイン → `/dashboard` に遷移するか確認

**ドリル画面**:
```
https://app.qualia-learning.org/drill
```
- [ ] 問題が読み込まれる（1,124問）
- [ ] フィルターが動作する（タグ、難易度）
- [ ] 解答・解説が表示される

**お問い合わせフォーム**:
```
https://app.qualia-learning.org/contact
```
- [ ] フォームが表示される
- [ ] フォーム送信が成功する
- [ ] 管理者にメールが届く (`qualia.sikaku@gmail.com`)
- [ ] ユーザーに自動返信メールが届く
- [ ] Resend Dashboard で "Delivered" ステータスを確認: https://resend.com/emails

**Rate Limiting テスト**:
```bash
# 60回/分を超えるリクエストを送信
for i in {1..65}; do curl -s https://app.qualia-learning.org/api/health; done
```
- [ ] 61回目以降のリクエストで `429 Too Many Requests` が返る
- [ ] `RateLimit-Limit`, `RateLimit-Remaining`, `Retry-After` ヘッダーが返る

**Sentry エラーテスト**:
1. わざとエラーを発生させる（例: 存在しない API エンドポイントにアクセス）
2. Sentry Dashboard で記録されているか確認: https://sentry.io/

**メール配信テスト（DKIM/SPF/DMARC）**:
1. お問い合わせフォームから送信
2. 受信メールのヘッダーを確認:
   ```
   Authentication-Results: mx.google.com;
     dkim=pass header.i=@qualia-learning.org;
     spf=pass;
     dmarc=pass
   ```

---

### ステップ 7: 旧プロジェクトの削除（該当する場合）

⚠️ **削除前に必ず以下を確認**:

#### 7-1. 削除前チェックリスト

- [ ] 旧プロジェクトの環境変数を控えた（スクショまたは `vercel env pull`）
- [ ] 旧プロジェクトにドメインが残っていない（Settings → Domains が空）
- [ ] 現行プロジェクトが GitHub と接続済み（Settings → Git が Connected）
- [ ] 現行プロジェクトで Production デプロイ成功
- [ ] 本番 URL でサインイン → ダッシュボード遷移を確認

#### 7-2. 旧プロジェクトのバックアップ

**方法1: Web UI でスクリーンショット**
1. 旧プロジェクト → Settings → Environment Variables
2. すべての環境変数をスクリーンショット

**方法2: CLI で .env ファイルにダウンロード**
```bash
# 旧プロジェクトに一時リンク
vercel link

# 環境変数をダウンロード
vercel env pull .env.vercel.backup
```

#### 7-3. ドメインの確認

1. 旧プロジェクト → Settings → Domains
2. ドメインが設定されている場合、**Remove** をクリック
3. すべてのドメインを削除してから次へ

#### 7-4. プロジェクトの削除

**方法1: Web UI**
1. 旧プロジェクト → Settings → General → **Delete Project**
2. プロジェクト名を入力して確認
3. **Delete** をクリック

**方法2: CLI**
```bash
# プロジェクト一覧を確認
vercel projects ls

# プロジェクトを削除
vercel rm <OLD_PROJECT_NAME> --yes
```

---

## 📊 デプロイ完了チェックリスト

### GitHub ✅
- [ ] GitHub に新規リポジトリを作成
- [ ] ローカルリポジトリを GitHub に接続
- [ ] すべてのコードを GitHub にプッシュ
- [ ] `.env` や `.env.local` がコミットされていないことを確認

### Vercel ✅
- [ ] Vercel にログイン
- [ ] 既存プロジェクトに GitHub リポジトリを接続
- [ ] ローカルと Vercel プロジェクトをリンク (`vercel link`)
- [ ] 本番ドメインを設定 (`app.qualia-learning.org`)
- [ ] Cloudflare で DNS レコードを追加
- [ ] 環境変数をすべて設定（必須: 15個）
- [ ] 本番デプロイ完了

### OAuth ✅
- [ ] GitHub OAuth App に本番コールバック URL を追加
- [ ] Google OAuth に本番リダイレクト URI を追加

### 動作確認 ✅
- [ ] トップページが正常に表示される
- [ ] ログインページが表示される
- [ ] Credentials / GitHub / Google でログインできる
- [ ] ドリル画面で問題が読み込まれる
- [ ] お問い合わせフォームが動作する
- [ ] メールが正常に送信される（自動返信 + 管理者通知）
- [ ] Rate limiting が動作する（60 req/min）
- [ ] Sentry でエラーが記録される
- [ ] メールの DKIM/SPF/DMARC が pass

### クリーンアップ ✅
- [ ] 旧プロジェクトの環境変数をバックアップ
- [ ] 旧プロジェクトのドメインを削除
- [ ] 旧プロジェクトを削除（該当する場合）

---

## 🔧 トラブルシューティング

### Git push が失敗する（認証エラー）

**エラー**:
```
remote: Support for password authentication was removed on August 13, 2021.
```

**解決方法**:
1. Personal Access Token (PAT) を作成: https://github.com/settings/tokens/new
2. 権限: `repo` にチェック
3. Git push 時、Password に PAT を入力

---

### Vercel デプロイが失敗する（環境変数エラー）

**エラー**:
```
Error: Environment variable not found: DATABASE_URL
```

**解決方法**:
1. Vercel Dashboard → Settings → Environment Variables
2. 不足している環境変数を追加
3. **Redeploy** をクリック

---

### メール送信が失敗する（401 Unauthorized）

**エラー**:
```
[Mail] Resend API error: 401 Unauthorized
```

**解決方法**:
1. `RESEND_API_KEY` が正しく設定されているか確認
2. Resend Dashboard で API key が有効か確認: https://resend.com/api-keys
3. 環境変数を更新した場合、Redeploy が必要

---

### データベース接続エラー

**エラー**:
```
PrismaClientInitializationError: Can't reach database server
```

**解決方法**:
1. `DATABASE_URL` が正しいか確認
2. PostgreSQL サーバーが起動しているか確認
3. Vercel の IP を許可リストに追加（Vercel の IP は動的なため、すべてを許可）
4. Prisma migration を実行:
   ```bash
   npx prisma migrate deploy
   ```

---

## ✅ 完了

すべてのチェックリストが完了したら、デプロイ完了です！

**本番URL**: https://app.qualia-learning.org

---

**作成日**: 2025-10-16
**作成者**: Claude Code
**ステータス**: ✅ Ready to deploy
