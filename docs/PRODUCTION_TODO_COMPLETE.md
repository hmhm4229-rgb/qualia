# 本番デプロイまでに必要な作業 - 完全版

**作成日**: 2025-10-16
**目的**: Qualia を本番環境にデプロイするために必要なすべての作業を網羅

---

## 📋 全体概要

**合計タスク数**: 15個
**推定所要時間**: 3〜5時間
**重要度**: ⭐⭐⭐ (すべて必須)

---

## 🎯 フェーズ1: インフラ準備（所要時間: 1〜2時間）

### 1️⃣ GitHub リポジトリ作成と接続 ⚠️ 最優先

**目的**: コードを GitHub に保存し、バージョン管理とデプロイパイプラインを構築

**手順**:
1. https://github.com/new にアクセス
2. リポジトリ情報を入力:
   - Repository name: `qualia`
   - Visibility: `Private` (推奨)
   - ⚠️ README、.gitignore、license は**すべてチェックしない**
3. **Create repository** をクリック

**ローカルから接続**:
```bash
cd c:\Users\PC_User\qualia
git add .
git commit -m "chore: initial commit (qualia production setup)"
git branch -M main
git remote add origin https://github.com/<YOUR_GH_USER>/qualia.git
git push -u origin main
git remote -v  # 確認
```

**必要な情報**:
- GitHub アカウント
- Personal Access Token (PAT) - 認証が求められた場合
  - 作成: https://github.com/settings/tokens/new
  - 権限: `repo` にチェック

**完了確認**:
- [ ] GitHub でコードが表示される
- [ ] `.env.example` が存在する
- [ ] `.env` や `.env.local` は**存在しない**
- [ ] `git remote -v` で origin が表示される

---

### 2️⃣ PostgreSQL データベース準備 ⚠️ 必須

**目的**: 本番環境用の PostgreSQL データベースを準備

**選択肢**:

#### オプション A: Vercel Postgres（推奨）
1. Vercel Dashboard → **Storage** → **Create Database**
2. **Postgres** を選択
3. リージョン: `Washington, D.C., USA (iad1)` または最寄り
4. **Create** をクリック
5. **Environment Variables** タブから接続情報をコピー:
   - `POSTGRES_URL` → `DATABASE_URL`
   - `POSTGRES_URL_NON_POOLING` → `DIRECT_URL`

#### オプション B: 外部 PostgreSQL（Supabase/Railway/Neon など）
1. アカウント作成とプロジェクト作成
2. 接続文字列を取得:
   ```
   postgresql://USER:PASSWORD@HOST:PORT/DB?schema=public
   ```

**必要な情報**:
- `DATABASE_URL`: 接続文字列（Connection pooling 対応）
- `DIRECT_URL`: 直接接続文字列（Migration 用）

**完了確認**:
- [ ] PostgreSQL インスタンスが作成された
- [ ] 接続文字列を取得した
- [ ] psql や GUI ツールで接続テスト成功

**メモ欄**:
```
DATABASE_URL=postgresql://...
DIRECT_URL=postgresql://...
```

---

### 3️⃣ Upstash Redis セットアップ ⚠️ 必須

**目的**: Rate Limiting（60 req/min）を実現するため

**手順**:
1. https://upstash.com/ にアクセス
2. アカウント作成（GitHub ログイン推奨）
3. **Create Database** → **Redis** を選択
4. 設定:
   - Name: `qualia-rate-limit`
   - Region: `Tokyo (ap-northeast-1)` または最寄り
   - Type: `Regional`
5. **Create** をクリック
6. **Details** タブから以下をコピー:
   - `UPSTASH_REDIS_REST_URL`
   - `UPSTASH_REDIS_REST_TOKEN`

**完了確認**:
- [ ] Redis インスタンスが作成された
- [ ] REST URL と Token を取得した

**メモ欄**:
```
UPSTASH_REDIS_REST_URL=https://...upstash.io
UPSTASH_REDIS_REST_TOKEN=...
```

---

### 4️⃣ Sentry プロジェクト作成 🔔 推奨

**目的**: エラー監視とデバッグ

**手順**:
1. https://sentry.io/ にアクセス
2. アカウント作成（GitHub ログイン推奨）
3. **Create Project** をクリック
4. Platform: **Next.js** を選択
5. Project name: `qualia`
6. Team: デフォルト
7. **Create Project** をクリック
8. DSN をコピー（例: `https://xxx@sentry.io/xxx`）

**完了確認**:
- [ ] Sentry プロジェクトが作成された
- [ ] DSN を取得した
- [ ] Organization slug を確認した

**メモ欄**:
```
SENTRY_DSN=https://...@sentry.io/...
NEXT_PUBLIC_SENTRY_DSN=https://...@sentry.io/...
SENTRY_ORG=your-org
SENTRY_PROJECT=qualia
```

---

### 5️⃣ Stripe 本番キー準備 ⚠️ 必須（決済機能を使う場合）

**目的**: Light/Pro プラン決済を有効化

**手順**:
1. https://dashboard.stripe.com/ にログイン
2. **Developers** → **API keys** をクリック
3. 右上のトグルを **Test mode** → **Live mode** に切り替え
4. 以下をコピー:
   - `Publishable key` → `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` (`pk_live_xxx`)
   - `Secret key` → `STRIPE_SECRET_KEY` (`sk_live_xxx`)
5. **Webhooks** → **Add endpoint** をクリック
   - Endpoint URL: `https://app.qualia-learning.org/api/stripe/webhook`
   - Events to send: `checkout.session.completed`, `customer.subscription.updated`, `customer.subscription.deleted`
   - **Add endpoint** → Signing secret をコピー → `STRIPE_WEBHOOK_SECRET` (`whsec_xxx`)
6. **Products** → Light/Pro プランの Price ID を確認
   - Light: `price_xxx`
   - Pro: `price_yyy`

**完了確認**:
- [ ] Live mode API keys を取得した
- [ ] Webhook エンドポイントを作成した
- [ ] Webhook signing secret を取得した
- [ ] Price IDs を確認した

**メモ欄**:
```
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_live_xxx
STRIPE_SECRET_KEY=sk_live_xxx
STRIPE_WEBHOOK_SECRET=whsec_xxx
STRIPE_PRICE_LIGHT=price_xxx
STRIPE_PRICE_PRO=price_yyy
```

---

### 6️⃣ GitHub OAuth App 作成 🔔 推奨

**目的**: GitHub ログインを有効化

**手順**:
1. GitHub → **Settings** → **Developer settings** → **OAuth Apps**
2. **New OAuth App** をクリック
3. 設定:
   - Application name: `Qualia`
   - Homepage URL: `https://app.qualia-learning.org`
   - Authorization callback URL: `https://app.qualia-learning.org/api/auth/callback/github`
4. **Register application** をクリック
5. **Client ID** をコピー
6. **Generate a new client secret** → Secret をコピー

**完了確認**:
- [ ] OAuth App が作成された
- [ ] Client ID を取得した
- [ ] Client Secret を取得した

**メモ欄**:
```
GITHUB_CLIENT_ID=...
GITHUB_CLIENT_SECRET=...
```

---

### 7️⃣ Google OAuth 設定 🔔 推奨

**目的**: Google ログインを有効化

**手順**:
1. https://console.cloud.google.com/ にアクセス
2. プロジェクトを作成（既存がない場合）
3. **APIs & Services** → **Credentials** をクリック
4. **Create Credentials** → **OAuth client ID** を選択
5. Application type: **Web application**
6. Name: `Qualia`
7. Authorized redirect URIs:
   - `https://app.qualia-learning.org/api/auth/callback/google`
8. **Create** をクリック
9. Client ID と Client Secret をコピー

**完了確認**:
- [ ] OAuth 2.0 Client ID が作成された
- [ ] Client ID を取得した
- [ ] Client Secret を取得した

**メモ欄**:
```
GOOGLE_CLIENT_ID=...
GOOGLE_CLIENT_SECRET=...
```

---

## 🚀 フェーズ2: Vercel デプロイ設定（所要時間: 30分〜1時間）

### 8️⃣ Vercel プロジェクトと GitHub リポジトリを接続 ⚠️ 必須

**目的**: 自動デプロイパイプラインを構築

**手順**:

#### A. 既存プロジェクトがある場合
1. Vercel Dashboard → 既存プロジェクトを開く
2. **Settings** → **Git** をクリック
3. **Connect Git Repository** をクリック
4. GitHub リポジトリを選択: `<YOUR_GH_USER>/qualia`
5. **Connect** をクリック

#### B. 新規プロジェクトの場合
1. Vercel Dashboard → **Add New** → **Project**
2. GitHub リポジトリを選択: `<YOUR_GH_USER>/qualia`
3. **Import** をクリック
4. Framework Preset: **Next.js** を選択
5. Build Command: `next build` (デフォルト)
6. Output Directory: `.next` (デフォルト)
7. Install Command: `npm install` (デフォルト)
8. **Deploy** は**まだクリックしない**（環境変数設定後）

#### C. ローカルからリンク
```bash
npm i -g vercel
vercel login
vercel whoami
vercel link  # 既存プロジェクトを選択
```

**完了確認**:
- [ ] Vercel プロジェクトが GitHub と接続された
- [ ] Settings → Git で "Connected" と表示される
- [ ] ローカルで `vercel link` 成功
- [ ] `.vercel/` ディレクトリが作成された

---

### 9️⃣ Cloudflare DNS 設定 ⚠️ 必須

**目的**: カスタムドメイン `app.qualia-learning.org` を設定

**手順**:

#### A. Vercel でドメインを追加
1. Vercel Dashboard → プロジェクト → **Settings** → **Domains**
2. **Add** をクリック
3. ドメイン名を入力: `app.qualia-learning.org`
4. **Add** をクリック
5. Vercel が表示する CNAME 値をメモ（例: `cname.vercel-dns.com`）

#### B. Cloudflare で DNS レコードを追加
1. https://dash.cloudflare.com/ にログイン
2. ドメイン `qualia-learning.org` を選択
3. **DNS** → **Records** → **Add record** をクリック
4. レコードを追加:
   ```
   Type:    CNAME
   Name:    app
   Target:  <Vercel が表示した値> (例: cname.vercel-dns.com)
   TTL:     Auto
   Proxy:   DNS only（灰色の雲アイコン）⚠️ 重要
   ```
5. **Save** をクリック

#### C. Vercel で確認
1. Vercel の Domains ページに戻る
2. `app.qualia-learning.org` が **Verified** になるまで待つ（数分〜数時間）
3. **Set as Primary** をクリック（推奨）

**完了確認**:
- [ ] Vercel でドメインが追加された
- [ ] Cloudflare で CNAME レコードが作成された
- [ ] Vercel で "Verified" と表示される
- [ ] DNS 伝播確認: `nslookup app.qualia-learning.org`

---

### 🔟 Vercel 環境変数設定 ⚠️ 必須

**目的**: すべての環境変数を Production 環境に設定

**手順**:
1. Vercel Dashboard → プロジェクト → **Settings** → **Environment Variables**
2. 以下の環境変数を1つずつ追加（**Production にチェック**）

**必須の環境変数（15個）**:

| Key | Value | 取得元 |
|-----|-------|--------|
| `NEXT_PUBLIC_APP_URL` | `https://app.qualia-learning.org` | - |
| `NEXTAUTH_URL` | `https://app.qualia-learning.org` | - |
| `AUTH_SECRET` | `<openssl rand -base64 32>` | ローカルで生成 |
| `DATABASE_URL` | `postgresql://...` | タスク2 |
| `DIRECT_URL` | `postgresql://...` | タスク2 |
| `UPSTASH_REDIS_REST_URL` | `https://...upstash.io` | タスク3 |
| `UPSTASH_REDIS_REST_TOKEN` | `...` | タスク3 |
| `RESEND_API_KEY` | `re_YuCFnqdg_64g9R4S3XaFnJuhqore3Tqc4` | 既存 |
| `MAIL_FROM` | `noreply@qualia-learning.org` | - |
| `MAIL_TO_ADMIN` | `qualia.sikaku@gmail.com` | - |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | `pk_live_xxx` | タスク5 |
| `STRIPE_SECRET_KEY` | `sk_live_xxx` | タスク5 |
| `STRIPE_WEBHOOK_SECRET` | `whsec_xxx` | タスク5 |
| `STRIPE_PRICE_LIGHT` | `price_xxx` | タスク5 |
| `STRIPE_PRICE_PRO` | `price_yyy` | タスク5 |

**推奨の環境変数（8個）**:

| Key | Value | 取得元 |
|-----|-------|--------|
| `SENTRY_DSN` | `https://...@sentry.io/...` | タスク4 |
| `NEXT_PUBLIC_SENTRY_DSN` | `https://...@sentry.io/...` | タスク4 |
| `SENTRY_ORG` | `your-org` | タスク4 |
| `SENTRY_PROJECT` | `qualia` | タスク4 |
| `GITHUB_CLIENT_ID` | `...` | タスク6 |
| `GITHUB_CLIENT_SECRET` | `...` | タスク6 |
| `GOOGLE_CLIENT_ID` | `...` | タスク7 |
| `GOOGLE_CLIENT_SECRET` | `...` | タスク7 |

**オプションの環境変数**:

| Key | Value | 備考 |
|-----|-------|------|
| `OPENAI_API_KEY` | `sk-proj-xxx` | AI 解説機能（PRO）|
| `NEXT_PUBLIC_RECAPTCHA_KEY` | `6L...` | スパム対策 |
| `RECAPTCHA_SECRET` | `6L...` | スパム対策 |
| `LOG_LEVEL` | `info` | ログレベル |

**AUTH_SECRET の生成**:
```bash
# Windows (Git Bash or WSL)
openssl rand -base64 32

# または Node.js
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

**完了確認**:
- [ ] 必須の環境変数15個すべて追加
- [ ] 推奨の環境変数8個追加（任意）
- [ ] `vercel env ls` で確認
- [ ] すべて Production にチェックされている

---

## 🗄️ フェーズ3: データベース構築（所要時間: 30分〜1時間）

### 1️⃣1️⃣ Prisma マイグレーション実行 ⚠️ 必須

**目的**: PostgreSQL にテーブルを作成

**手順**:

#### A. ローカルから Prisma CLI を使用
```bash
# 環境変数を設定（一時的）
set DATABASE_URL=postgresql://...
set DIRECT_URL=postgresql://...

# マイグレーション実行
npx prisma migrate deploy

# 確認
npx prisma db push
```

#### B. Vercel CLI から実行（推奨）
```bash
# Vercel 環境にリンク
vercel link

# Production 環境の環境変数を使ってマイグレーション
vercel env pull .env.production
npx prisma migrate deploy
```

#### C. pgAdmin や TablePlus で確認
- 接続してテーブルが作成されているか確認
- 主要テーブル: `User`, `Question`, `Choice`, `DrillAnswer`, `Subscription`, etc.

**完了確認**:
- [ ] `prisma migrate deploy` が成功
- [ ] PostgreSQL に全テーブルが作成された
- [ ] エラーログがない
- [ ] `User`, `Question`, `Session` テーブルが存在する

---

### 1️⃣2️⃣ 問題データインポート ⚠️ 必須

**目的**: 1,124問を PostgreSQL にインポート

**手順**:

#### A. インポートスクリプトを確認
```bash
# scripts/import_questions.ts が存在することを確認
ls scripts/import_questions.ts
```

#### B. 問題データファイルを確認
```bash
# data/ ディレクトリ内の JSON ファイルを確認
ls data/*.json
```

**主要ファイル**:
- `data/questions.otsu4.v1.json` - 基本1,124問
- `data/questions.otsu4.add-2025-10-16-*.json` - 追加問題（複数ファイル）

#### C. インポート実行
```bash
# 環境変数を設定
set DATABASE_URL=postgresql://...

# メインデータをインポート
npm run import:otsu4

# または個別にインポート
npx tsx scripts/import_questions.ts data/questions.otsu4.v1.json otsu4
```

#### D. データ確認
```bash
# psql で確認
psql $DATABASE_URL -c "SELECT COUNT(*) FROM \"Question\";"
```

**期待される出力**:
```
 count
-------
  1124
(1 row)
```

**完了確認**:
- [ ] インポートスクリプトが正常終了
- [ ] PostgreSQL に 1,124問が登録された
- [ ] `Question` テーブルに `choices` リレーションが正しい
- [ ] `Qualification` と `Subject` が作成された

---

## 🌐 フェーズ4: デプロイと検証（所要時間: 30分〜1時間）

### 1️⃣3️⃣ 本番デプロイ実行 ⚠️ 必須

**目的**: Vercel に本番デプロイして Build 成功を確認

**手順**:

#### A. Git push で自動デプロイ（推奨）
```bash
# GitHub にプッシュ（環境変数設定後に実行）
git push origin main
```

#### B. Vercel CLI で手動デプロイ
```bash
vercel --prod
```

#### C. Vercel Dashboard で確認
1. Vercel Dashboard → プロジェクト → **Deployments**
2. 最新のデプロイメントをクリック
3. **Building** → **Uploading** → **Ready** の順に進む
4. Build Logs を確認してエラーがないか確認

**よくある Build エラー**:
- `Environment variable not found: DATABASE_URL` → タスク10で環境変数を追加
- `Module not found: '@/lib/prisma'` → `npx prisma generate` を実行
- `Type error in src/auth.ts` → Auth.js の型定義を確認

**完了確認**:
- [ ] Build が成功（緑色の "Ready"）
- [ ] デプロイ URL が生成された
- [ ] Build Logs にエラーがない
- [ ] `https://app.qualia-learning.org` にアクセスできる

---

### 1️⃣4️⃣ 動作確認テスト ⚠️ 必須

**目的**: すべての主要機能が本番環境で動作することを確認

**テスト項目**:

#### A. トップページ
```
URL: https://app.qualia-learning.org
```
- [ ] ページが正常に表示される
- [ ] ダークモード切り替えが動作する
- [ ] ナビゲーションが表示される
- [ ] レスポンシブデザインが動作する（モバイル表示確認）

#### B. ログインページ
```
URL: https://app.qualia-learning.org/signin
```
- [ ] Credentials ログインフォームが表示される
- [ ] GitHub ボタンが表示される
- [ ] Google ボタンが表示される

#### C. 認証テスト
**Credentials ログイン**:
1. 新規ユーザー登録: `/api/auth/register` (POST)
   ```json
   {
     "name": "Test User",
     "email": "test@example.com",
     "password": "testpass123"
   }
   ```
2. ログイン: `/signin` → Credentials でログイン
3. `/dashboard` にリダイレクトされるか確認

**GitHub OAuth**:
1. `/signin` → GitHub ボタンをクリック
2. GitHub 認証画面が表示される
3. 認証後、`/dashboard` にリダイレクトされる

**Google OAuth**:
1. `/signin` → Google ボタンをクリック
2. Google 認証画面が表示される
3. 認証後、`/dashboard` にリダイレクトされる

- [ ] Credentials ログイン成功
- [ ] GitHub OAuth ログイン成功
- [ ] Google OAuth ログイン成功
- [ ] ログアウト機能動作

#### D. ドリル画面
```
URL: https://app.qualia-learning.org/drill
```
- [ ] 問題が読み込まれる（1,124問）
- [ ] フィルターが動作する（タグ、難易度）
- [ ] 問題が表示される
- [ ] 選択肢をクリックできる
- [ ] 解答・解説が表示される
- [ ] 次の問題に進める

#### E. お問い合わせフォーム
```
URL: https://app.qualia-learning.org/contact
```
1. フォームに入力:
   - 名前: テスト太郎
   - メールアドレス: your-test-email@example.com
   - 件名: テスト送信
   - 本文: これはテストメールです
2. 「送信」をクリック
3. 確認:
   - [ ] 成功メッセージが表示される
   - [ ] 管理者メールに通知が届く (`qualia.sikaku@gmail.com`)
   - [ ] テストメールアドレスに自動返信が届く
   - [ ] Resend Dashboard で "Delivered" ステータスを確認

**Resend Dashboard**:
- URL: https://resend.com/emails
- メールの配信状況を確認

#### F. Rate Limiting テスト
```bash
# 60回/分を超えるリクエストを送信
for ($i=1; $i -le 65; $i++) {
  curl -s https://app.qualia-learning.org/api/health
}
```
- [ ] 61回目以降のリクエストで `429 Too Many Requests` が返る
- [ ] `RateLimit-Limit: 60` ヘッダーが返る
- [ ] `RateLimit-Remaining: 0` ヘッダーが返る
- [ ] `Retry-After` ヘッダーが返る

#### G. Sentry エラーテスト
1. わざとエラーを発生させる:
   - 存在しない URL にアクセス: `/api/nonexistent`
   - または存在しない問題 ID にアクセス: `/drill?q=invalid`
2. Sentry Dashboard を確認: https://sentry.io/
3. エラーが記録されているか確認

- [ ] Sentry にエラーが記録される
- [ ] スタックトレースが表示される
- [ ] User context が記録される（PII は除外）

#### H. メール配信品質テスト（DKIM/SPF/DMARC）
1. お問い合わせフォームから送信
2. 受信メールのヘッダーを表示（Gmail: "メッセージのソースを表示"）
3. 以下を確認:
   ```
   Authentication-Results: mx.google.com;
     dkim=pass header.i=@qualia-learning.org;
     spf=pass;
     dmarc=pass
   ```

- [ ] `dkim=pass` が表示される
- [ ] `spf=pass` が表示される
- [ ] `dmarc=pass` が表示される
- [ ] メールがスパムフォルダに入らない

**完了確認**:
- [ ] トップページ ✅
- [ ] ログイン機能 ✅
- [ ] OAuth 認証 ✅
- [ ] ドリル機能 ✅
- [ ] メール送信 ✅
- [ ] Rate Limiting ✅
- [ ] Sentry 監視 ✅
- [ ] メール品質 ✅

---

## 🛡️ フェーズ5: バックアップと運用（所要時間: 30分）

### 1️⃣5️⃣ AWS S3 セットアップと GitHub Actions バックアップ設定 🔔 推奨

**目的**: データベースの夜間自動バックアップ

**手順**:

#### A. AWS S3 バケットを作成
1. AWS Console → S3 → **Create bucket**
2. Bucket name: `qualia-db-backups`
3. Region: `ap-northeast-1` (東京)
4. **Block all public access**: チェックを入れる
5. **Bucket Versioning**: Enable（推奨）
6. **Create bucket** をクリック

#### B. AWS IAM ユーザーを作成
1. IAM → **Users** → **Add users**
2. User name: `github-actions-backup`
3. **Attach policies directly** → `AmazonS3FullAccess`（または custom policy）
4. **Create user** をクリック
5. **Security credentials** → **Create access key**
6. Use case: **Other**
7. Access Key ID と Secret Access Key をコピー

#### C. GitHub Secrets を設定
1. GitHub リポジトリ → **Settings** → **Secrets and variables** → **Actions**
2. **New repository secret** をクリック
3. 以下の Secrets を追加:
   ```
   DATABASE_URL=postgresql://...
   AWS_ACCESS_KEY_ID=AKIA...
   AWS_SECRET_ACCESS_KEY=...
   AWS_REGION=ap-northeast-1
   S3_BACKUP_BUCKET=qualia-db-backups
   ```

#### D. GitHub Actions ワークフローを確認
- ファイル: `.github/workflows/db-backup.yml`
- スケジュール: 毎日 JST 03:15 (UTC 18:15)

#### E. 手動実行でテスト
1. GitHub リポジトリ → **Actions** → **Nightly DB Backup**
2. **Run workflow** → **Run workflow**
3. ワークフロー実行を確認
4. AWS S3 でバックアップファイルが作成されたか確認

**完了確認**:
- [ ] S3 バケットが作成された
- [ ] IAM ユーザーが作成された
- [ ] GitHub Secrets が設定された
- [ ] 手動実行でバックアップ成功
- [ ] S3 にバックアップファイルが存在する

---

## ✅ 完了チェックリスト

### フェーズ1: インフラ準備 ✅
- [ ] 1. GitHub リポジトリ作成と接続
- [ ] 2. PostgreSQL データベース準備
- [ ] 3. Upstash Redis セットアップ
- [ ] 4. Sentry プロジェクト作成
- [ ] 5. Stripe 本番キー準備
- [ ] 6. GitHub OAuth App 作成
- [ ] 7. Google OAuth 設定

### フェーズ2: Vercel デプロイ設定 ✅
- [ ] 8. Vercel と GitHub を接続
- [ ] 9. Cloudflare DNS 設定
- [ ] 10. Vercel 環境変数設定（15個以上）

### フェーズ3: データベース構築 ✅
- [ ] 11. Prisma マイグレーション実行
- [ ] 12. 問題データインポート（1,124問）

### フェーズ4: デプロイと検証 ✅
- [ ] 13. 本番デプロイ実行と Build 成功確認
- [ ] 14. 動作確認テスト（全8項目）

### フェーズ5: バックアップと運用 ✅
- [ ] 15. AWS S3 と GitHub Actions バックアップ設定

---

## 📊 進捗トラッキング

**現在の進捗**: 0 / 15 タスク完了

**次のアクション**:
1. GitHub でリポジトリを作成
2. PostgreSQL と Redis をセットアップ
3. Vercel に環境変数を設定
4. デプロイして動作確認

---

## 🔧 トラブルシューティング

### Git push が失敗する
**エラー**: `remote: Support for password authentication was removed`

**解決**:
1. Personal Access Token (PAT) を作成: https://github.com/settings/tokens/new
2. 権限: `repo` にチェック
3. Git push 時、Password に PAT を入力

---

### Vercel ビルドが失敗する
**エラー**: `Error: Environment variable not found: DATABASE_URL`

**解決**:
1. Vercel Dashboard → Settings → Environment Variables
2. 不足している環境変数を追加
3. Redeploy をクリック

---

### データベース接続エラー
**エラー**: `PrismaClientInitializationError: Can't reach database server`

**解決**:
1. `DATABASE_URL` が正しいか確認
2. PostgreSQL サーバーが起動しているか確認
3. Vercel の IP を許可リストに追加（Vercel の IP は動的）
4. `npx prisma migrate deploy` を実行

---

### メール送信が失敗する
**エラー**: `[Mail] Resend API error: 401 Unauthorized`

**解決**:
1. `RESEND_API_KEY` が正しく設定されているか確認
2. Resend Dashboard で API key が有効か確認: https://resend.com/api-keys
3. Vercel で環境変数を更新した場合、Redeploy が必要

---

## 📚 参考ドキュメント

- [DEPLOYMENT_STEPS.md](./DEPLOYMENT_STEPS.md) - 詳細手順書
- [DEPLOY_QUICK_START.md](./DEPLOY_QUICK_START.md) - クイックスタート
- [RESEND_PRODUCTION_SETUP.md](./RESEND_PRODUCTION_SETUP.md) - Email 設定
- [GITHUB_VERCEL_SETUP.md](./GITHUB_VERCEL_SETUP.md) - Git/Vercel 連携

---

**作成日**: 2025-10-16
**作成者**: Claude Code
**推定所要時間**: 3〜5時間
**ステータス**: ✅ Ready to execute
