# Qualia 本番環境デプロイ - 最終ガイド

**作成日**: 2025-10-19
**本番ドメイン**: `app.qualia-learning.org`
**Vercel プロジェクト**: `qualia`

---

## ✅ 確認済み事項

### プロジェクト状態
- ✅ ビルド成功 (`npm run build`)
- ✅ 133ページ生成完了
- ✅ First Load JS: 102kB
- ✅ OAuth ボタンを直接リンク方式に変更済み
- ✅ middleware.ts に `/api/auth/*` 除外設定済み

### 本番環境
- ✅ ドメイン: `app.qualia-learning.org` (Vercel に紐付け済み)
- ✅ Vercel プロジェクト: `qualia`
- ✅ 最新デプロイ: 2時間前 (Production)

### 環境変数（既に設定済み）
- ✅ NEXTAUTH_URL (Production)
- ✅ NEXTAUTH_SECRET (Production)
- ✅ AUTH_SECRET (Production)
- ✅ AUTH_URL (Production)
- ✅ AUTH_TRUST_HOST (Production)
- ✅ GOOGLE_CLIENT_ID (Production)
- ✅ GOOGLE_CLIENT_SECRET (Production)
- ✅ LINE_CLIENT_ID (Production)
- ✅ LINE_CLIENT_SECRET (Production)
- ✅ NEXTAUTH_DEBUG (Production)

---

## 🔧 必要な作業

### 1. 環境変数の値を確認・更新 (Vercel Dashboard)

**Vercel Dashboard にアクセス:**
https://vercel.com/qualia2/qualia/settings/environment-variables

**確認・更新が必要な環境変数:**

#### A. NEXTAUTH_URL
```
現在の値: 確認が必要
正しい値: https://app.qualia-learning.org
```

#### B. AUTH_URL
```
現在の値: 確認が必要
正しい値: https://app.qualia-learning.org
```

#### C. NEXTAUTH_SECRET (本番環境専用)
```
新しい値を生成: xeKm7dqULmo78TtMFek8iMpM8ZA/vXbVzIyJ6uNz5jo=
```
**重要**: 開発環境と異なる値を使用してください

#### D. AUTH_SECRET
```
NEXTAUTH_SECRET と同じ値: xeKm7dqULmo78TtMFek8iMpM8ZA/vXbVzIyJ6uNz5jo=
```

#### E. AUTH_TRUST_HOST
```
正しい値: false
```
**重要**: 本番環境では必ず `false` に設定

---

### 2. Google OAuth の本番URL登録

**Google Cloud Console:**
https://console.cloud.google.com/apis/credentials

**手順:**
1. 既存の OAuth 2.0 クライアント ID を選択（または新規作成）
2. 「承認済みのリダイレクト URI」に追加:
   ```
   https://app.qualia-learning.org/api/auth/callback/google
   ```
3. 保存

**確認:**
- 開発環境用 `http://localhost:3001/api/auth/callback/google` は残す（開発時に必要）
- 本番環境用を追加

**本番環境用のクライアントID/シークレットが異なる場合:**
- Vercel で `GOOGLE_CLIENT_ID` と `GOOGLE_CLIENT_SECRET` を更新

---

### 3. LINE Login の本番URL登録

**LINE Developers Console:**
https://developers.line.biz/console/

**手順:**
1. チャンネル設定を開く
2. 「LINEログイン設定」タブ
3. 「コールバックURL」に追加:
   ```
   https://app.qualia-learning.org/api/auth/callback/line
   ```
4. 保存

**確認:**
- 開発環境用 `http://localhost:3001/api/auth/callback/line` は残す
- 本番環境用を追加

**本番環境用のチャンネルID/シークレットが異なる場合:**
- Vercel で `LINE_CLIENT_ID` と `LINE_CLIENT_SECRET` を更新

---

### 4. データベース確認

**現在のデータベース設定を確認:**

Vercel Dashboard → Storage で以下を確認:
- Vercel Postgres が作成されているか
- `DATABASE_URL` が設定されているか
- `DIRECT_URL` が設定されているか

**データベースが未設定の場合:**

```bash
# Vercel Dashboard → Storage → Create Database → Postgres

# または Supabase を使用:
# https://supabase.com/
# Project Settings → Database → Connection String
# DATABASE_URL (Pooling) と DIRECT_URL (Direct) を Vercel に設定
```

**マイグレーション実行:**

```bash
# ローカルから本番DBに接続
DATABASE_URL="<本番DBのURL>" npx prisma migrate deploy

# または Vercel のビルドコマンドに追加:
# Settings → General → Build Command
# npm run build && npx prisma migrate deploy
```

---

### 5. Stripe Webhook 設定（決済機能使用時）

**Stripe Dashboard:**
https://dashboard.stripe.com/webhooks

**手順:**
1. 「エンドポイントを追加」をクリック
2. エンドポイントURL:
   ```
   https://app.qualia-learning.org/api/webhooks/stripe
   ```
3. リッスンするイベントを選択:
   - `checkout.session.completed`
   - `customer.subscription.created`
   - `customer.subscription.updated`
   - `customer.subscription.deleted`
4. エンドポイントを作成
5. **署名シークレット** をコピー
6. Vercel で `STRIPE_WEBHOOK_SECRET` を設定

**Stripe API キーの確認:**
- `STRIPE_SECRET_KEY`: 本番環境用 `sk_live_...` を使用
- `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`: 本番環境用 `pk_live_...` を使用

---

## 🚀 デプロイ手順

### オプション A: Git Push でデプロイ（推奨）

```bash
# 変更をコミット
git add .
git commit -m "feat: production-ready with OAuth anchor links"

# main ブランチにプッシュ
git push origin main
```

Vercel が自動的に本番環境にデプロイします。

### オプション B: Vercel CLI でデプロイ

```bash
# 本番環境にデプロイ
vercel --prod
```

---

## ✅ デプロイ後の確認

### 1. サインインページの確認

```bash
# ブラウザで開く
open https://app.qualia-learning.org/signin
```

**手動確認:**
- [ ] ページが正常に表示される
- [ ] Google ログインボタンがある
- [ ] LINE ログインボタンがある
- [ ] Email/Passwordフォームがある

### 2. 認証フローのテスト

#### Google OAuth
1. 「Google でログイン」をクリック
2. Google アカウントを選択
3. 同意画面が表示される（初回のみ）
4. ダッシュボードにリダイレクトされる
5. ログイン状態が維持される

#### LINE Login
1. 「LINE でログイン」をクリック
2. LINE ログイン画面が表示される
3. 認証後、ダッシュボードにリダイレクトされる
4. ログイン状態が維持される

#### Email/Password
1. テストユーザーでログイン
   - Email: test@example.com
   - Password: (データベースに登録済みのパスワード)
2. ダッシュボードにリダイレクトされる

### 3. ログの確認

**Vercel Dashboard:**
https://vercel.com/qualia2/qualia/logs

**確認項目:**
- [ ] エラーログがないか
- [ ] 認証リクエストが成功しているか
- [ ] リダイレクトが正常か

### 4. セキュリティヘッダーの確認

```bash
curl -I https://app.qualia-learning.org
```

**期待されるヘッダー:**
- `X-Frame-Options: DENY`
- `X-Content-Type-Options: nosniff`
- `Referrer-Policy: strict-origin-when-cross-origin`
- `Strict-Transport-Security: max-age=63072000`

---

## 🔍 トラブルシューティング

### 問題: Google OAuth で「リダイレクト URI が一致しません」

**解決策:**
1. Google Cloud Console で承認済みリダイレクトURIを確認
2. 正確に `https://app.qualia-learning.org/api/auth/callback/google` が登録されているか確認
3. プロトコル (`https://`) とパスが完全一致しているか確認

### 問題: LINE Login で「コールバックURLが登録されていません」

**解決策:**
1. LINE Developers Console でコールバックURLを確認
2. `https://app.qualia-learning.org/api/auth/callback/line` が登録されているか確認
3. チャンネルIDが正しいか確認

### 問題: 「Missing NEXTAUTH_SECRET」エラー

**解決策:**
1. Vercel Dashboard → Environment Variables
2. `NEXTAUTH_SECRET` が Production 環境に設定されているか確認
3. 値が空でないか確認
4. 再デプロイ: `vercel --prod --force`

### 問題: データベース接続エラー

**解決策:**
1. `DATABASE_URL` が正しく設定されているか確認
2. データベースが起動しているか確認
3. マイグレーションが実行されているか確認:
   ```bash
   DATABASE_URL="<本番URL>" npx prisma migrate status
   ```

### 問題: ページが404エラー

**解決策:**
1. Vercel でビルドが成功しているか確認
2. ルーティングが正しいか確認
3. `app.qualia-learning.org` が Vercel プロジェクト `qualia` に紐付いているか確認

---

## 📊 監視設定（推奨）

### Vercel Analytics
https://vercel.com/qualia2/qualia/analytics

**確認項目:**
- ページビュー
- レスポンス時間
- エラー率
- Core Web Vitals

### Sentry（オプション）

**設定手順:**
1. Sentry プロジェクト作成: https://sentry.io/
2. DSN を取得
3. Vercel で環境変数設定:
   ```bash
   SENTRY_DSN=https://...
   NEXT_PUBLIC_SENTRY_DSN=https://...
   ```
4. 再デプロイ

---

## 📝 チェックリスト

### デプロイ前
- [ ] Vercel で NEXTAUTH_URL を `https://app.qualia-learning.org` に設定
- [ ] Vercel で AUTH_URL を `https://app.qualia-learning.org` に設定
- [ ] Vercel で NEXTAUTH_SECRET を本番環境専用の値に設定
- [ ] Vercel で AUTH_TRUST_HOST を `false` に設定
- [ ] Google OAuth に本番URLを登録
- [ ] LINE Login に本番URLを登録
- [ ] データベース設定確認
- [ ] Stripe Webhook 設定（決済機能使用時）

### デプロイ後
- [ ] サインインページが表示される
- [ ] Google ログインが動作する
- [ ] LINE ログインが動作する
- [ ] Email/Password ログインが動作する
- [ ] ダッシュボードが表示される
- [ ] ログアウトが動作する
- [ ] セキュリティヘッダーが設定されている
- [ ] Vercel ログにエラーがない

---

## 🎯 次のステップ

1. **本番環境の環境変数を更新**
   - Vercel Dashboard で NEXTAUTH_URL, AUTH_URL を確認・更新
   - NEXTAUTH_SECRET を本番環境専用の値に変更

2. **OAuth プロバイダーに本番URLを登録**
   - Google Cloud Console で承認済みリダイレクトURIに追加
   - LINE Developers Console でコールバックURLに追加

3. **デプロイ実行**
   - Git push または `vercel --prod`

4. **動作確認**
   - すべての認証フローをテスト
   - エラーログを確認

5. **監視設定**
   - Vercel Analytics を有効化
   - （オプション）Sentry を設定

---

**本番環境URL**: https://app.qualia-learning.org

**準備完了！** 🚀

上記のチェックリストに従って、本番環境にデプロイしてください。

---

**作成日**: 2025-10-19
**最終更新**: 2025-10-19
