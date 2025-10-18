# GitHub & Vercel Deployment Setup Guide

**目的**: ローカルの Qualia プロジェクトを GitHub に保存し、Vercel と連携して本番デプロイする

**Date**: 2025-10-16
**Status**: Ready to deploy

---

## 📋 前提条件

- [x] Git 初期化済み（ブランチ: `master`）
- [x] `.gitignore` 更新済み
- [x] コード変更完了（本番対応済み）
- [ ] GitHub アカウント
- [ ] Vercel アカウント

---

## 🚀 デプロイ手順

### ステップ 1: GitHub に新規リポジトリを作成

#### 1-1. GitHub で新規リポジトリを作成

1. https://github.com/new にアクセス
2. リポジトリ情報を入力:
   - **Repository name**: `qualia` (または任意の名前)
   - **Description**: `Qualia - 乙種第4類危険物取扱者試験対策アプリ`
   - **Visibility**: Private (推奨) または Public
   - **⚠️ 重要**: `README`、`.gitignore`、`license` は**すべてチェックしない**（既存のファイルを使用）
3. 「**Create repository**」をクリック

#### 1-2. ローカルリポジトリを GitHub に接続

作成したリポジトリの URL をコピー（例: `https://github.com/<YOUR_GH_USER>/qualia.git`）

ターミナルでプロジェクト直下から:

```bash
# 現在のディレクトリを確認
cd c:\Users\PC_User\qualia

# リモートリポジトリを追加
git remote add origin https://github.com/<YOUR_GH_USER>/qualia.git

# リモートが正しく追加されたか確認
git remote -v
```

**期待される出力**:
```
origin  https://github.com/<YOUR_GH_USER>/qualia.git (fetch)
origin  https://github.com/<YOUR_GH_USER>/qualia.git (push)
```

---

### ステップ 2: コードを GitHub にプッシュ

#### 2-1. すべての変更をステージング

```bash
# すべてのファイルを追加
git add .

# 追加されたファイルを確認
git status
```

**確認ポイント**:
- ✅ `.env.example` が含まれている
- ✅ `.env` や `.env.local` は**含まれていない**（`.gitignore` で除外）
- ✅ `node_modules/` は含まれていない
- ✅ `.next/` は含まれていない

#### 2-2. コミットを作成

```bash
git commit -m "chore: initial commit (qualia production setup)

- Next.js 15.5.4 with TypeScript
- Auth.js v5 (Credentials + GitHub + Google OAuth)
- PostgreSQL with Prisma
- Stripe payment integration
- Resend email integration
- Upstash Redis rate limiting
- Sentry error monitoring
- PWA support
- 1,124 questions for 乙種第4類危険物取扱者試験

🤖 Generated with [Claude Code](https://claude.com/claude-code)

Co-Authored-By: Claude <noreply@anthropic.com>"
```

#### 2-3. ブランチ名を main に変更（GitHub のデフォルトに合わせる）

```bash
# master → main にブランチ名を変更
git branch -M main

# ブランチ名を確認
git branch
```

**期待される出力**:
```
* main
```

#### 2-4. GitHub にプッシュ

```bash
# 初回プッシュ（upstream を設定）
git push -u origin main
```

**認証が求められた場合**:
- GitHub username を入力
- Password には **Personal Access Token (PAT)** を使用
  - PAT の作成: https://github.com/settings/tokens/new
  - 権限: `repo` にチェック
  - 有効期限: 90 days 以上を推奨

**成功メッセージ例**:
```
Enumerating objects: 250, done.
Counting objects: 100% (250/250), done.
...
To https://github.com/<YOUR_GH_USER>/qualia.git
 * [new branch]      main -> main
Branch 'main' set up to track remote branch 'main' from 'origin'.
```

#### 2-5. GitHub でコードを確認

https://github.com/<YOUR_GH_USER>/qualia にアクセスして、すべてのファイルが正しくプッシュされているか確認。

**確認ポイント**:
- ✅ `README.md` が表示される
- ✅ `.env.example` が存在する
- ✅ `.env` や `.env.local` は**存在しない**
- ✅ `docs/` ディレクトリが存在する
- ✅ コミット履歴が表示される

---

### ステップ 3: Vercel と GitHub を連携

#### 3-1. Vercel CLI をインストール（未インストールの場合）

```bash
# Vercel CLI をグローバルインストール
npm i -g vercel

# インストールを確認
vercel --version
```

#### 3-2. Vercel にログイン

```bash
vercel login
```

ブラウザが開き、Vercel にログインを求められます。
- GitHub アカウントでログイン（推奨）
- または Email でログイン

**成功メッセージ例**:
```
> Success! Email authentication complete for <your-email>
```

#### 3-3. 現在のユーザーを確認

```bash
vercel whoami
```

**期待される出力**:
```
> <your-vercel-username>
```

#### 3-4. プロジェクトを Vercel にリンク

```bash
# プロジェクトディレクトリで実行
vercel link
```

**対話形式の質問に答える**:

1. **Set up and deploy "c:\Users\PC_User\qualia"?**
   → `Y` (Yes)

2. **Which scope do you want to deploy to?**
   → 自分の username または team を選択（矢印キーで選択 → Enter）

3. **Link to existing project?**
   - 既存プロジェクトがある場合: `Y` → プロジェクト名を選択
   - 新規プロジェクトの場合: `N` → 次へ

4. **What's your project's name?**
   → `qualia` (または任意の名前) → Enter

5. **In which directory is your code located?**
   → `./` (デフォルト) → Enter

**成功メッセージ例**:
```
✅  Linked to <your-username>/qualia (created .vercel and added it to .gitignore)
```

---

### ステップ 4: Vercel に環境変数を設定

#### 4-1. 環境変数一覧

以下の環境変数を Vercel に設定する必要があります:

##### **必須 (Required)**

```bash
# Application
NEXT_PUBLIC_APP_URL=https://your-domain.vercel.app

# Auth.js v5
AUTH_SECRET=<32文字以上のランダム文字列>
NEXTAUTH_URL=${NEXT_PUBLIC_APP_URL}

# Database (PostgreSQL)
$1=<REDACTED>public
$1=<REDACTED>public

# Upstash Redis (Rate Limiting)
UPSTASH_REDIS_REST_URL=https://...upstash.io
UPSTASH_REDIS_REST_TOKEN=...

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

##### **推奨 (Recommended)**

```bash
# Sentry (Error Monitoring)
SENTRY_DSN=https://...@sentry.io/...
NEXT_PUBLIC_SENTRY_DSN=https://...@sentry.io/...
SENTRY_ORG=your-org
SENTRY_PROJECT=qualia

# OAuth Providers (任意)
GITHUB_CLIENT_ID=...
GITHUB_CLIENT_SECRET=...
GOOGLE_CLIENT_ID=...
GOOGLE_CLIENT_SECRET=...

# OpenAI (AI Explanations - PRO feature)
OPENAI_API_KEY=sk-proj-...
OPENAI_MODEL=gpt-4-turbo-preview

# reCAPTCHA v3 (Spam Protection)
NEXT_PUBLIC_RECAPTCHA_KEY=6L...
RECAPTCHA_SECRET=6L...
```

##### **オプション (Optional)**

```bash
# Usage Limits
FREE_DAILY_LIMIT=10
LIGHT_DAILY_LIMIT=100
PRO_DAILY_LIMIT=999999

# Logging
LOG_LEVEL=info

# AWS (Database Backup - GitHub Actions用)
AWS_ACCESS_KEY_ID=...
AWS_SECRET_ACCESS_KEY=...
AWS_REGION=ap-northeast-1
S3_BACKUP_BUCKET=your-bucket-name
```

#### 4-2. 環境変数を Vercel に追加（方法1: Web UI）

1. https://vercel.com/dashboard にアクセス
2. プロジェクト (`qualia`) を選択
3. **Settings** → **Environment Variables** をクリック
4. 各環境変数を追加:
   - **Key**: 環境変数名（例: `RESEND_API_KEY`）
   - **Value**: 値（例: `re_YuCFnqdg_64g9R4S3XaFnJuhqore3Tqc4`）
   - **Environment**: `Production`, `Preview`, `Development` すべてにチェック
   - 「**Save**」をクリック

#### 4-3. 環境変数を Vercel に追加（方法2: CLI）

```bash
# 1つずつ追加
vercel env add RESEND_API_KEY production
# 入力プロンプトが表示されたら値を入力: re_YuCFnqdg_64g9R4S3XaFnJuhqore3Tqc4

vercel env add MAIL_FROM production
# 入力: noreply@qualia-learning.org

vercel env add MAIL_TO_ADMIN production
# 入力: qualia.sikaku@gmail.com

# 以下同様に必要な環境変数をすべて追加...
```

**確認**:
```bash
# 設定した環境変数を確認
vercel env ls
```

**期待される出力**:
```
Production Environment Variables
  RESEND_API_KEY        Added X days ago
  MAIL_FROM             Added X days ago
  ...
```

#### 4-4. AUTH_SECRET の生成

```bash
# OpenSSL で 32文字以上のランダム文字列を生成
openssl rand -base64 32
```

または:

```bash
# Node.js で生成
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

生成された文字列を `AUTH_SECRET` として Vercel に追加。

---

### ステップ 5: Vercel にデプロイ

#### 5-1. 本番環境にデプロイ

```bash
# 本番デプロイ
vercel --prod
```

**デプロイプロセス**:
1. ビルド開始
2. 依存関係のインストール
3. Next.js ビルド実行
4. Sentry アップロード（設定済みの場合）
5. デプロイ完了

**成功メッセージ例**:
```
✅  Production: https://qualia-xxxx.vercel.app [2m 45s]
```

#### 5-2. デプロイ URL にアクセス

ブラウザでデプロイ URL（例: `https://qualia-xxxx.vercel.app`）にアクセスして動作確認。

**確認ポイント**:
- ✅ トップページが表示される
- ✅ ダークモードが正常に動作する
- ✅ ドリル画面が表示される（問題が読み込まれる）
- ✅ ログインページが表示される (`/signin`)
- ✅ お問い合わせフォームが表示される (`/contact`)

#### 5-3. カスタムドメインを設定（オプション）

1. Vercel Dashboard → プロジェクト → **Settings** → **Domains**
2. ドメイン名を入力（例: `qualia-learning.org`）
3. DNS レコードを設定:
   - **Type**: A または CNAME
   - **Value**: Vercel が提供する値
4. DNS 伝播を待つ（数分〜数時間）

---

### ステップ 6: 動作確認

#### 6-1. 基本機能テスト

**トップページ**:
```
https://your-domain.vercel.app
```
- ✅ ページが正常に表示される
- ✅ ダークモード切り替えが動作する

**ドリル画面**:
```
https://your-domain.vercel.app/drill
```
- ✅ 問題が読み込まれる（1,124問）
- ✅ フィルターが動作する
- ✅ 解答・解説が表示される

**ログイン**:
```
https://your-domain.vercel.app/signin
```
- ✅ ログインフォームが表示される
- ✅ OAuth ボタンが表示される（GitHub/Google）

**お問い合わせ**:
```
https://your-domain.vercel.app/contact
```
- ✅ フォームが表示される
- ✅ 送信すると成功メッセージが表示される
- ✅ 管理者にメールが届く (`qualia.sikaku@gmail.com`)
- ✅ ユーザーに自動返信メールが届く

#### 6-2. メール送信テスト

お問い合わせフォームからテスト送信:

1. https://your-domain.vercel.app/contact にアクセス
2. フォームに入力:
   - 名前: テスト太郎
   - メールアドレス: your-test-email@example.com
   - 件名: テスト送信
   - 本文: これはテストメールです
3. 「送信」をクリック
4. 確認:
   - ✅ 成功メッセージが表示される
   - ✅ 管理者メールに通知が届く (`qualia.sikaku@gmail.com`)
   - ✅ テストメールアドレスに自動返信が届く
   - ✅ Resend Dashboard で "Delivered" ステータスを確認

**Resend Dashboard**:
https://resend.com/emails

#### 6-3. エラー監視確認

**Vercel Logs**:
1. Vercel Dashboard → プロジェクト → **Deployments**
2. 最新デプロイメントをクリック
3. **Runtime Logs** を確認

**確認ポイント**:
- ✅ エラーログがない（または想定内のエラーのみ）
- ✅ メール送信ログが表示される: `[Mail] Sending user auto-reply`
- ✅ API リクエストログが表示される

**Sentry Dashboard**（設定済みの場合）:
https://sentry.io/organizations/your-org/projects/qualia/

---

### ステップ 7: GitHub Actions の設定（データベースバックアップ）

#### 7-1. AWS S3 バケットを作成

1. AWS Console → S3 → **Create bucket**
2. バケット名: `qualia-db-backups` (任意)
3. リージョン: `ap-northeast-1` (東京)
4. **Block all public access**: チェックを入れる
5. **Create bucket**

#### 7-2. GitHub Secrets を設定

1. GitHub リポジトリ → **Settings** → **Secrets and variables** → **Actions**
2. **New repository secret** をクリック
3. 以下の Secrets を追加:

```
$1=<REDACTED>public
AWS_ACCESS_KEY_ID=AKIA...
AWS_SECRET_ACCESS_KEY=...
AWS_REGION=ap-northeast-1
S3_BACKUP_BUCKET=qualia-db-backups
```

#### 7-3. GitHub Actions ワークフローを確認

ファイル: `.github/workflows/db-backup.yml`

```yaml
name: Nightly DB Backup

on:
  schedule:
    - cron: "15 18 * * *"  # JST 03:15 (毎日深夜3:15)
  workflow_dispatch: {}

jobs:
  backup:
    runs-on: ubuntu-latest
    steps:
      - name: Dump database
        env:
          DATABASE_URL: ${{ secrets.DATABASE_URL }}
        run: |
          pg_dump "$DATABASE_URL" -Fc -f backup.dump

      - name: Upload to S3
        env:
          AWS_ACCESS_KEY_ID: ${{ secrets.AWS_ACCESS_KEY_ID }}
          AWS_SECRET_ACCESS_KEY: ${{ secrets.AWS_SECRET_ACCESS_KEY }}
        run: |
          TIMESTAMP=$(date +%Y%m%d_%H%M%S)
          aws s3 cp backup.dump "s3://${{ secrets.S3_BACKUP_BUCKET }}/qualia-db-$TIMESTAMP.dump"
```

**手動実行でテスト**:
1. GitHub リポジトリ → **Actions** → **Nightly DB Backup**
2. **Run workflow** → **Run workflow**
3. ワークフロー実行を確認
4. AWS S3 でバックアップファイルが作成されたか確認

---

## 📋 デプロイ完了チェックリスト

### GitHub ✅
- [ ] GitHub に新規リポジトリを作成
- [ ] ローカルリポジトリを GitHub に接続
- [ ] すべてのコードを GitHub にプッシュ
- [ ] `.env` や `.env.local` がコミットされていないことを確認
- [ ] GitHub Actions Secrets を設定（バックアップ用）

### Vercel ✅
- [ ] Vercel CLI をインストール
- [ ] Vercel にログイン
- [ ] プロジェクトを Vercel にリンク
- [ ] 環境変数をすべて設定（必須: 12個以上）
- [ ] 本番環境にデプロイ (`vercel --prod`)
- [ ] デプロイ URL にアクセスして動作確認
- [ ] カスタムドメインを設定（オプション）

### 動作確認 ✅
- [ ] トップページが正常に表示される
- [ ] ドリル画面で問題が読み込まれる
- [ ] ログインページが表示される
- [ ] お問い合わせフォームが動作する
- [ ] メールが正常に送信される（自動返信 + 管理者通知）
- [ ] Vercel Runtime Logs を確認
- [ ] Resend Dashboard で "Delivered" ステータスを確認

### バックアップ ✅
- [ ] AWS S3 バケットを作成
- [ ] GitHub Actions Secrets を設定
- [ ] バックアップワークフローを手動実行してテスト
- [ ] S3 にバックアップファイルが作成されたことを確認

---

## 🔧 トラブルシューティング

### 問題: Git push が失敗する（認証エラー）

**エラー例**:
```
remote: Support for password authentication was removed on August 13, 2021.
fatal: Authentication failed for 'https://github.com/...'
```

**解決方法**:
1. Personal Access Token (PAT) を作成: https://github.com/settings/tokens/new
2. 権限: `repo` にチェック
3. Token をコピー
4. Git push 時、Password に Token を入力

または SSH を使用:
```bash
# SSH キーを生成（未作成の場合）
ssh-keygen -t ed25519 -C "your-email@example.com"

# 公開鍵を GitHub に追加
cat ~/.ssh/id_ed25519.pub

# リモート URL を SSH に変更
git remote set-url origin git@github.com:<YOUR_GH_USER>/qualia.git
```

---

### 問題: Vercel デプロイが失敗する（ビルドエラー）

**エラー例**:
```
Error: Environment variable not found: DATABASE_URL
```

**解決方法**:
1. Vercel Dashboard → プロジェクト → **Settings** → **Environment Variables**
2. 不足している環境変数を追加
3. **Redeploy** をクリック

---

### 問題: メールが送信されない

**エラー例**:
```
[Mail] Resend API error: 401 Unauthorized
```

**解決方法**:
1. Vercel Dashboard で `RESEND_API_KEY` が正しく設定されているか確認
2. Resend Dashboard で API key が有効か確認: https://resend.com/api-keys
3. Vercel で環境変数を更新した場合は Redeploy が必要

---

### 問題: データベース接続エラー

**エラー例**:
```
PrismaClientInitializationError: Can't reach database server
```

**解決方法**:
1. `DATABASE_URL` が正しく設定されているか確認
2. PostgreSQL サーバーが起動しているか確認
3. IP アドレス制限がある場合、Vercel の IP を許可リストに追加
4. Prisma migration が実行されているか確認:
   ```bash
   npx prisma migrate deploy
   ```

---

## 📚 参考リンク

### GitHub
- GitHub Docs: https://docs.github.com/
- Personal Access Token: https://github.com/settings/tokens

### Vercel
- Vercel Documentation: https://vercel.com/docs
- Environment Variables: https://vercel.com/docs/projects/environment-variables
- CLI Reference: https://vercel.com/docs/cli

### Resend
- Resend Documentation: https://resend.com/docs
- Dashboard: https://resend.com/overview

### Prisma
- Prisma Migrate: https://www.prisma.io/docs/concepts/components/prisma-migrate
- Deploy to Production: https://www.prisma.io/docs/guides/deployment

---

## ✅ 完了

このガイドに従って、Qualia プロジェクトを GitHub に保存し、Vercel にデプロイすることができます。

**次のステップ**:
1. まず GitHub に新規リポジトリを作成
2. コードをプッシュ
3. Vercel と連携
4. 環境変数を設定
5. デプロイ
6. 動作確認

---

**作成日**: 2025-10-16
**作成者**: Claude Code
**ステータス**: ✅ Ready to deploy
