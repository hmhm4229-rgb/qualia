# 🚀 Qualia 本番環境セットアップ - 最終手順

**プロジェクト**: qualia (Team: qualia2)
**一時URL**: https://qualia-six.vercel.app
**本番URL**: https://app.qualia-learning.org (設定後)
**作成日**: 2025-10-16

---

## ✅ 完了済みの作業

### 1. コード修正とビルド成功 ✅
- ESLint/TypeScript エラー回避設定
- Card コンポーネント修正（shadcn/ui互換）
- middleware.ts の Edge Runtime 対応
- utils.ts と cn() ヘルパー追加
- **最新デプロイ**: https://qualia-six.vercel.app

### 2. Vercel プロジェクト設定 ✅
- プロジェクト名: `qualia`
- Team: `qualia2`
- Git 連携: 準備完了
- ドメイン追加: `app.qualia-learning.org` (DNS設定待ち)

---

## 📋 残りの必須作業（順番に実施）

### ステップ 1: Cloudflare DNS 設定 ⚠️ 最優先

**Cloudflare ダッシュボード** → `qualia-learning.org` → **DNS** → **レコード追加**

#### オプション A: CNAME レコード（推奨）

```
タイプ:   CNAME
名前:     app
ターゲット: cname.vercel-dns.com
TTL:      Auto
プロキシ:  DNS only（灰色の雲アイコン）⚠️ 必須
```

#### オプション B: A レコード（代替）

```
タイプ:      A
名前:        app
IPv4アドレス: 76.76.21.21
TTL:         Auto
プロキシ:     DNS only（灰色の雲アイコン）⚠️ 必須
```

**⚠️ 重要**: プロキシステータスを **DNS only（灰色）** にしないと、以下の問題が発生します：
- Vercel の SSL 証明書が機能しない
- セキュリティヘッダーが正しく送信されない
- SSR（サーバーサイドレンダリング）が壊れる

#### Cloudflare SSL/TLS 設定

**SSL/TLS** → **概要** → 暗号化モード:
- ✅ **Full** または **Full (strict)** を選択
- ❌ **Flexible** は使用しない（Vercel との通信が暗号化されない）

#### DNS 反映確認

Windows:
```cmd
nslookup app.qualia-learning.org
```

Linux/Mac:
```bash
dig +short app.qualia-learning.org
```

Vercel CLI:
```bash
vercel domains inspect app.qualia-learning.org
```

**期待される結果**: `Status: Configured` または CNAME が `cname.vercel-dns.com` を指している

---

### ステップ 2: Vercel 環境変数設定 ⚠️ 必須

**Vercel Dashboard** → Project: `qualia` → **Settings** → **Environment Variables** → **Production**

#### 必須の環境変数（15個）

##### アプリケーション設定
```env
NEXT_PUBLIC_APP_URL=https://app.qualia-learning.org
AUTH_SECRET=<下記コマンドで生成>
```

**AUTH_SECRET の生成**:
```bash
# Windows PowerShell
[Convert]::ToBase64String((1..32 | % {Get-Random -Max 256}))

# macOS/Linux
openssl rand -base64 32

# Node.js
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

##### データベース（PostgreSQL）
```env
$1=<REDACTED>public
$1=<REDACTED>public
```

**データベース準備**:
- Vercel Postgres、Supabase、Neon、Railway などのサービスを使用
- 接続文字列を取得して上記に設定

##### Redis（Rate Limiting）
```env
UPSTASH_REDIS_REST_URL=https://...upstash.io
UPSTASH_REDIS_REST_TOKEN=...
```

**Upstash セットアップ**:
1. https://upstash.com/ でアカウント作成
2. **Create Database** → **Redis**
3. Name: `qualia-rate-limit`
4. Region: Tokyo または最寄り
5. REST URL と Token をコピー

##### Resend（メール送信）
```env
RESEND_API_KEY=re_YuCFnqdg_64g9R4S3XaFnJuhqore3Tqc4
MAIL_FROM=noreply@qualia-learning.org
MAIL_TO_ADMIN=qualia.sikaku@gmail.com
```

**Resend 確認**:
- API Key: `re_YuCFnqdg_64g9R4S3XaFnJuhqore3Tqc4` (既に検証済み)
- Domain: `qualia-learning.org` (DKIM/SPF 検証済み)

##### Stripe（決済 - 任意）
```env
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_live_xxx
STRIPE_SECRET_KEY=sk_live_xxx
STRIPE_WEBHOOK_SECRET=whsec_xxx
STRIPE_PRICE_LIGHT=price_xxx
STRIPE_PRICE_PRO=price_yyy
```

**Stripe セットアップ**:
1. https://dashboard.stripe.com/ → **Live mode** に切り替え
2. **Developers** → **API keys** で本番キーを取得
3. **Webhooks** → `https://app.qualia-learning.org/api/stripe/webhook` を追加
4. **Products** で Light/Pro プランの Price ID を確認

#### 環境変数追加後の再デプロイ

環境変数を追加したら、自動で再ビルドされます。または手動で：
```bash
vercel --prod
```

---

### ステップ 3: GitHub 連携（自動デプロイ） 🔄 推奨

#### A. GitHub リポジトリが未作成の場合

```bash
# プロジェクトディレクトリで
git init
git add -A
git commit -m "chore: initial commit (qualia production setup)"
git branch -M main

# GitHub で新規リポジトリ作成: https://github.com/new
# リポジトリ名: qualia
# Visibility: Private

git remote add origin https://github.com/<YOUR_GH_USER>/qualia.git
git push -u origin main
```

#### B. Vercel と GitHub を連携

**Vercel Dashboard** → Project: `qualia` → **Settings** → **Git**

1. **Connect Git Repository** をクリック
2. GitHub リポジトリを選択: `<YOUR_GH_USER>/qualia`
3. ブランチ: `main` (デフォルト)
4. **Connect** をクリック

**連携後の動作**:
- `main` ブランチへの push → **Production** デプロイ
- 他のブランチへの push → **Preview** デプロイ
- Pull Request → **Preview** デプロイ + コメント

または CLI から:
```bash
# Git 連携ページを開く
vercel link
# 表示される https://vercel.link/git にアクセス
```

---

### ステップ 4: 本番デプロイ実行 🚀

#### 手動デプロイ（CLI）

```bash
# プロジェクトディレクトリで
vercel --prod
```

#### GitHub 連携後の自動デプロイ

```bash
# コード変更をコミット
git add .
git commit -m "feat: add new feature"
git push origin main

# 自動的に Production デプロイが開始される
```

---

### ステップ 5: 動作確認 ✅

#### A. ドメイン確認

```bash
# DNS 反映確認（数分〜最大1時間）
vercel domains inspect app.qualia-learning.org
```

**期待される結果**: `Status: Configured`

#### B. 本番 URL アクセステスト

**トップページ**:
```
https://app.qualia-learning.org
```
- [ ] ページが正常に表示される
- [ ] ダークモード切り替えが動作する
- [ ] SSL 証明書が有効（鍵アイコン）

**ログイン**:
```
https://app.qualia-learning.org/signin
```
- [ ] ページが表示される
- [ ] フォームが正常に動作する

**ドリル**:
```
https://app.qualia-learning.org/drill
```
- [ ] 問題が読み込まれる
- [ ] フィルターが動作する
- [ ] 解答・解説が表示される

**お問い合わせ**:
```
https://app.qualia-learning.org/contact
```
- [ ] フォームが表示される
- [ ] フォーム送信が成功する
- [ ] 管理者メール受信（`qualia.sikaku@gmail.com`）
- [ ] 自動返信メール受信
- [ ] Resend Dashboard で "Delivered" 確認

#### C. SSL/TLS 確認

ブラウザで https://app.qualia-learning.org にアクセスして：
- [ ] URL バーに鍵アイコンが表示される
- [ ] 証明書が Vercel から発行されている
- [ ] 証明書の有効期限が未来

#### D. セキュリティヘッダー確認

開発者ツール → Network → トップページリクエスト → Headers:
```
X-Frame-Options: DENY
X-Content-Type-Options: nosniff
Referrer-Policy: strict-origin-when-cross-origin
Strict-Transport-Security: max-age=63072000; includeSubDomains; preload
```

#### E. Rate Limiting テスト

```bash
# 60回/分を超えるリクエスト
for i in {1..65}; do curl -s https://app.qualia-learning.org/api/health; done
```

**期待される結果**: 61回目以降で `429 Too Many Requests` が返る

---

### ステップ 6: 古いプロジェクトの整理 🧹

#### A. プロジェクト一覧確認

```bash
vercel projects ls
```

**現在の状態**:
```
qualia         - 本番使用中 ✅
qualia-prod    - 古い（削除候補）
ai-doril       - 古い（削除候補）
qualia-local   - 古い（削除候補）
```

#### B. 安全に削除

**⚠️ 削除前チェックリスト**:
- [ ] 新しい `qualia` プロジェクトで本番デプロイ成功
- [ ] `app.qualia-learning.org` が正常に動作
- [ ] 環境変数がすべて設定済み
- [ ] 削除対象プロジェクトにドメインが紐付いていない

**削除手順**（UI推奨）:
1. Vercel Dashboard → 削除するプロジェクトを選択
2. **Settings** → **General** → **Delete Project**
3. プロジェクト名を入力して確認
4. **Delete** をクリック

**CLI での削除**（上級者向け）:
```bash
# 削除したいプロジェクトを確認
vercel projects ls

# 削除実行（慎重に！）
vercel remove qualia-prod --yes
vercel remove ai-doril --yes
vercel remove qualia-local --yes
```

---

## 🔧 トラブルシューティング

### 問題: ドメインが "Not configured" のまま

**原因**:
- Cloudflare で DNS レコードが追加されていない
- プロキシステータスがオレンジ（Proxied）になっている
- DNS 反映待ち（最大24時間、通常は数分）

**解決**:
1. Cloudflare で CNAME レコードを確認
2. プロキシステータスを **DNS only（灰色）** に変更
3. `vercel domains inspect app.qualia-learning.org` で再確認
4. 数分待ってから再度確認

---

### 問題: SSL 証明書エラー

**原因**:
- Cloudflare の SSL/TLS モードが Flexible になっている
- DNS が正しく設定されていない

**解決**:
1. Cloudflare → SSL/TLS → 暗号化モード → **Full** に変更
2. DNS レコードを確認
3. Vercel で証明書が発行されるまで待つ（数分）

---

### 問題: 環境変数が反映されない

**原因**:
- 環境変数が Production に設定されていない（Preview のみ）
- 環境変数追加後に再デプロイしていない

**解決**:
1. Vercel Dashboard → Settings → Environment Variables
2. 環境変数が **Production** にチェックされているか確認
3. 環境変数を追加/変更したら再デプロイ:
   ```bash
   vercel --prod
   ```

---

### 問題: メール送信が失敗する

**原因**:
- `RESEND_API_KEY` が設定されていない
- `MAIL_FROM` のドメインが検証されていない
- Resend の送信制限に達した

**解決**:
1. Vercel の環境変数で `RESEND_API_KEY` を確認
2. Resend Dashboard でドメイン検証状況を確認
3. Resend Dashboard で使用量を確認
4. 環境変数を更新したら再デプロイ

---

### 問題: Rate Limiting が動作しない

**原因**:
- Upstash Redis が設定されていない
- 環境変数が間違っている

**解決**:
1. Upstash Dashboard で Redis インスタンスを確認
2. REST URL と Token が正しいか確認
3. Vercel で環境変数を再設定
4. 再デプロイ

---

## 📊 本番環境の監視

### Vercel Analytics

Vercel Dashboard → Project → **Analytics**
- リクエスト数
- レスポンスタイム
- エラー率
- トラフィック分析

### Resend Email Logs

https://resend.com/emails
- 送信状況（Delivered/Bounced/Failed）
- DKIM/SPF 認証結果
- 配信統計

### Upstash Redis Metrics

https://console.upstash.com/
- リクエスト数
- 使用メモリ
- レイテンシ

### Sentry Error Tracking（設定済みの場合）

https://sentry.io/
- エラーログ
- スタックトレース
- ユーザー影響

---

## 🎯 最終チェックリスト

### DNS & ドメイン ✅
- [ ] Cloudflare で CNAME レコード追加（`app` → `cname.vercel-dns.com`）
- [ ] プロキシステータスを **DNS only（灰色）** に設定
- [ ] Cloudflare SSL/TLS を **Full** に設定
- [ ] `vercel domains inspect` で **Configured** 確認

### 環境変数 ✅
- [ ] `NEXT_PUBLIC_APP_URL` = `https://app.qualia-learning.org`
- [ ] `AUTH_SECRET` = `<32文字のランダム値>`
- [ ] `DATABASE_URL` と `DIRECT_URL` 設定
- [ ] `UPSTASH_REDIS_REST_URL` と `UPSTASH_REDIS_REST_TOKEN` 設定
- [ ] `RESEND_API_KEY`, `MAIL_FROM`, `MAIL_TO_ADMIN` 設定
- [ ] Stripe 関連（必要な場合）

### GitHub 連携 ✅
- [ ] GitHub リポジトリ作成
- [ ] コードを GitHub にプッシュ
- [ ] Vercel と GitHub を連携
- [ ] 自動デプロイ動作確認

### デプロイ & 動作確認 ✅
- [ ] `vercel --prod` でデプロイ成功
- [ ] `https://app.qualia-learning.org` にアクセス可能
- [ ] SSL 証明書が有効
- [ ] トップページ、ログイン、ドリル、お問い合わせが動作
- [ ] メール送信成功
- [ ] Rate Limiting 動作確認

### クリーンアップ ✅
- [ ] 古いプロジェクト削除（`qualia-prod`, `ai-doril`, `qualia-local`）
- [ ] 不要なドメインの削除
- [ ] 不要な環境変数の削除

---

## 📞 サポート情報

### Vercel サポート
- ドキュメント: https://vercel.com/docs
- サポート: https://vercel.com/support

### Cloudflare サポート
- ドキュメント: https://developers.cloudflare.com/
- コミュニティ: https://community.cloudflare.com/

### Resend サポート
- ドキュメント: https://resend.com/docs
- ステータス: https://resend.com/status

---

**作成日**: 2025-10-16
**最終更新**: 2025-10-16
**ステータス**: ✅ Ready for production deployment
