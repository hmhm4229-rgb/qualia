# Qualia デプロイ - クイックスタート 🚀

**目的**: 最速で GitHub → Vercel デプロイを完了する

---

## 📋 前提条件

- [x] Git 初期化済み
- [x] コード準備完了
- [ ] GitHub アカウント
- [ ] Vercel アカウント

---

## ⚡ クイックスタート（5分）

### 1️⃣ GitHub に保存（2分）

```bash
# 1. GitHub で新規リポジトリ作成: https://github.com/new
#    - Repository name: qualia
#    - Visibility: Private
#    - README/gitignore/license: すべてチェックしない

# 2. ローカルから GitHub に接続
git remote add origin https://github.com/<YOUR_GH_USER>/qualia.git

# 3. すべてをコミット & プッシュ
git add .
git commit -m "chore: initial commit (qualia production setup)"
git branch -M main
git push -u origin main
```

**確認**: https://github.com/<YOUR_GH_USER>/qualia

---

### 2️⃣ Vercel にデプロイ（3分）

```bash
# 1. Vercel CLI をインストール（初回のみ）
npm i -g vercel

# 2. ログイン
vercel login

# 3. プロジェクトをリンク
vercel link
# → Yを選択 → team/username を選択 → プロジェクト名: qualia

# 4. 本番デプロイ
vercel --prod
```

**デプロイ URL**: 出力される URL にアクセスして確認

---

### 3️⃣ 環境変数を設定（3分）

**Vercel Dashboard**: https://vercel.com/dashboard

1. プロジェクト選択: `qualia`
2. **Settings** → **Environment Variables**
3. 以下を追加（最低限必須）:

```env
# Auth
AUTH_SECRET=<openssl rand -base64 32 で生成>
NEXT_PUBLIC_APP_URL=https://your-domain.vercel.app

# Database (PostgreSQL)
$1=<REDACTED>public
$1=<REDACTED>public

# Redis (Rate Limiting)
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

4. **Save** → **Redeploy**

---

### 4️⃣ 動作確認（1分）

```
✅ https://your-domain.vercel.app
✅ https://your-domain.vercel.app/drill
✅ https://your-domain.vercel.app/contact
```

**メールテスト**:
1. `/contact` でフォーム送信
2. 管理者メール確認: qualia.sikaku@gmail.com
3. Resend Dashboard 確認: https://resend.com/emails

---

## 🎯 完了チェックリスト

- [ ] GitHub にコードがプッシュされた
- [ ] Vercel にデプロイされた
- [ ] 環境変数が設定された
- [ ] トップページが表示される
- [ ] ドリル画面が動作する
- [ ] メールが送信できる

---

## 🔧 よくあるエラー

### エラー: Git push 失敗（認証エラー）

**解決**: Personal Access Token を使用
1. https://github.com/settings/tokens/new
2. 権限: `repo` にチェック
3. Git push 時、Password に Token を入力

---

### エラー: Vercel ビルド失敗

**解決**: 環境変数を確認
1. Vercel Dashboard → Settings → Environment Variables
2. 不足している変数を追加
3. Redeploy

---

### エラー: メール送信失敗（401）

**解決**: Resend API Key を確認
1. `RESEND_API_KEY` が正しく設定されているか確認
2. Vercel で環境変数更新後、Redeploy が必要

---

## 📚 詳細ガイド

詳細な手順は [GITHUB_VERCEL_SETUP.md](./GITHUB_VERCEL_SETUP.md) を参照

---

**作成日**: 2025-10-16
**所要時間**: 約10分
**ステータス**: ✅ Ready to deploy
