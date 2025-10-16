# 本番デプロイ チェックリスト 📋

**所要時間**: 3〜5時間
**最終更新**: 2025-10-16

---

## 🎯 クイックチェックリスト

### フェーズ1: インフラ準備（1〜2時間）

- [ ] **1. GitHub リポジトリ作成**
  - [ ] https://github.com/new でリポジトリ作成
  - [ ] `git remote add origin` 実行
  - [ ] `git push -u origin main` 成功
  - [ ] GitHub でコードを確認

- [ ] **2. PostgreSQL データベース**
  - [ ] Vercel Postgres または外部 DB 作成
  - [ ] `DATABASE_URL` 取得
  - [ ] `DIRECT_URL` 取得
  - [ ] 接続テスト成功

- [ ] **3. Upstash Redis**
  - [ ] https://upstash.com/ でアカウント作成
  - [ ] Redis database 作成（Tokyo region）
  - [ ] `UPSTASH_REDIS_REST_URL` 取得
  - [ ] `UPSTASH_REDIS_REST_TOKEN` 取得

- [ ] **4. Sentry**（推奨）
  - [ ] https://sentry.io/ でプロジェクト作成
  - [ ] `SENTRY_DSN` 取得
  - [ ] `SENTRY_ORG` と `SENTRY_PROJECT` 確認

- [ ] **5. Stripe 本番キー**
  - [ ] Live mode に切り替え
  - [ ] `pk_live_xxx` 取得
  - [ ] `sk_live_xxx` 取得
  - [ ] Webhook エンドポイント作成
  - [ ] `whsec_xxx` 取得
  - [ ] Price IDs 確認（Light/Pro）

- [ ] **6. GitHub OAuth**（推奨）
  - [ ] OAuth App 作成
  - [ ] Client ID 取得
  - [ ] Client Secret 取得
  - [ ] Callback URL: `https://app.qualia-learning.org/api/auth/callback/github`

- [ ] **7. Google OAuth**（推奨）
  - [ ] Google Cloud Console でプロジェクト作成
  - [ ] OAuth 2.0 Client ID 作成
  - [ ] Client ID 取得
  - [ ] Client Secret 取得
  - [ ] Redirect URI: `https://app.qualia-learning.org/api/auth/callback/google`

---

### フェーズ2: Vercel デプロイ設定（30分〜1時間）

- [ ] **8. Vercel と GitHub 接続**
  - [ ] Vercel Dashboard → Settings → Git
  - [ ] GitHub リポジトリを接続
  - [ ] `vercel login` 実行
  - [ ] `vercel link` 実行
  - [ ] `.vercel/` ディレクトリ作成確認

- [ ] **9. Cloudflare DNS**
  - [ ] Vercel で `app.qualia-learning.org` 追加
  - [ ] CNAME 値をメモ
  - [ ] Cloudflare で CNAME レコード追加
  - [ ] Proxy: DNS only（灰色の雲）
  - [ ] Vercel で "Verified" 確認

- [ ] **10. Vercel 環境変数設定**
  - [ ] `NEXT_PUBLIC_APP_URL` = `https://app.qualia-learning.org`
  - [ ] `NEXTAUTH_URL` = `https://app.qualia-learning.org`
  - [ ] `AUTH_SECRET` = `<openssl rand -base64 32>`
  - [ ] `DATABASE_URL` = `postgresql://...`
  - [ ] `DIRECT_URL` = `postgresql://...`
  - [ ] `UPSTASH_REDIS_REST_URL` = `https://...`
  - [ ] `UPSTASH_REDIS_REST_TOKEN` = `...`
  - [ ] `RESEND_API_KEY` = `re_YuCFnqdg_64g9R4S3XaFnJuhqore3Tqc4`
  - [ ] `MAIL_FROM` = `noreply@qualia-learning.org`
  - [ ] `MAIL_TO_ADMIN` = `qualia.sikaku@gmail.com`
  - [ ] `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` = `pk_live_xxx`
  - [ ] `STRIPE_SECRET_KEY` = `sk_live_xxx`
  - [ ] `STRIPE_WEBHOOK_SECRET` = `whsec_xxx`
  - [ ] `STRIPE_PRICE_LIGHT` = `price_xxx`
  - [ ] `STRIPE_PRICE_PRO` = `price_yyy`
  - [ ] 推奨: Sentry 関連（4個）
  - [ ] 推奨: OAuth 関連（4個）

---

### フェーズ3: データベース構築（30分〜1時間）

- [ ] **11. Prisma マイグレーション**
  - [ ] 環境変数を設定
  - [ ] `npx prisma migrate deploy` 実行
  - [ ] テーブル作成確認（User, Question, Session, etc.）
  - [ ] エラーログなし

- [ ] **12. 問題データインポート**
  - [ ] `data/questions.otsu4.v1.json` 確認
  - [ ] `npm run import:otsu4` 実行
  - [ ] 1,124問がインポートされたか確認
  - [ ] `SELECT COUNT(*) FROM "Question";` で確認

---

### フェーズ4: デプロイと検証（30分〜1時間）

- [ ] **13. 本番デプロイ**
  - [ ] `git push origin main` または `vercel --prod`
  - [ ] Build 成功（"Ready"）
  - [ ] Build Logs にエラーなし
  - [ ] `https://app.qualia-learning.org` にアクセス可能

- [ ] **14. 動作確認テスト**
  - [ ] A. トップページが表示される
  - [ ] B. ログインページが表示される
  - [ ] C. Credentials ログイン成功
  - [ ] C. GitHub OAuth ログイン成功
  - [ ] C. Google OAuth ログイン成功
  - [ ] D. ドリル画面で問題が読み込まれる
  - [ ] E. お問い合わせフォームが動作する
  - [ ] E. メールが送信される（自動返信 + 管理者通知）
  - [ ] E. Resend Dashboard で "Delivered" 確認
  - [ ] F. Rate Limiting が動作する（60 req/min で 429）
  - [ ] G. Sentry にエラーが記録される
  - [ ] H. メール DKIM/SPF/DMARC = pass

---

### フェーズ5: バックアップと運用（30分）

- [ ] **15. AWS S3 バックアップ**（推奨）
  - [ ] S3 バケット作成（`qualia-db-backups`）
  - [ ] IAM ユーザー作成（Access Key 取得）
  - [ ] GitHub Secrets 設定（5個）
  - [ ] GitHub Actions 手動実行でテスト
  - [ ] S3 にバックアップファイル確認

---

## 📊 進捗状況

**完了**: __ / 15 タスク

**現在のフェーズ**: フェーズ1

**次のアクション**:
1. GitHub でリポジトリを作成
2. PostgreSQL と Redis をセットアップ
3. 環境変数をすべて準備

---

## 🚨 重要な注意事項

### 必須タスク（⚠️）
これらのタスクをスキップすると、アプリケーションが動作しません:
1. GitHub リポジトリ作成
2. PostgreSQL データベース
3. Upstash Redis
5. Stripe 本番キー（決済機能を使う場合）
8. Vercel と GitHub 接続
9. Cloudflare DNS 設定
10. Vercel 環境変数設定（最低15個）
11. Prisma マイグレーション
12. 問題データインポート
13. 本番デプロイ
14. 動作確認テスト

### 推奨タスク（🔔）
これらをスキップしても基本動作しますが、ユーザー体験が向上します:
4. Sentry（エラー監視）
6. GitHub OAuth（GitHub ログイン）
7. Google OAuth（Google ログイン）
15. AWS S3 バックアップ（データ保護）

---

## 💾 メモ欄（取得した情報を記録）

### DATABASE_URL
```
postgresql://...
```

### UPSTASH_REDIS
```
UPSTASH_REDIS_REST_URL=https://...
UPSTASH_REDIS_REST_TOKEN=...
```

### SENTRY
```
SENTRY_DSN=https://...@sentry.io/...
SENTRY_ORG=...
SENTRY_PROJECT=qualia
```

### STRIPE
```
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_live_...
STRIPE_SECRET_KEY=sk_live_...
STRIPE_WEBHOOK_SECRET=whsec_...
STRIPE_PRICE_LIGHT=price_...
STRIPE_PRICE_PRO=price_...
```

### GITHUB_OAUTH
```
GITHUB_CLIENT_ID=...
GITHUB_CLIENT_SECRET=...
```

### GOOGLE_OAUTH
```
GOOGLE_CLIENT_ID=...
GOOGLE_CLIENT_SECRET=...
```

### AUTH_SECRET
```bash
# 生成コマンド
openssl rand -base64 32

# 生成された値
AUTH_SECRET=...
```

---

## 📚 詳細ドキュメント

各タスクの詳細手順は以下を参照:
- [docs/PRODUCTION_TODO_COMPLETE.md](docs/PRODUCTION_TODO_COMPLETE.md) - 完全版手順書
- [docs/DEPLOYMENT_STEPS.md](docs/DEPLOYMENT_STEPS.md) - ステップバイステップガイド
- [docs/DEPLOY_QUICK_START.md](docs/DEPLOY_QUICK_START.md) - クイックスタート

---

**作成日**: 2025-10-16
**ステータス**: ✅ Ready to use
