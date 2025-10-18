# Resend 本番メール送信設定ガイド

**目的**: 本番メール送信のため Resend APIキー（Sending access）を発行し、Vercel/ローカルに設定して到達確認まで完了させる

**前提条件**:
- 送信ドメイン: `qualia-learning.org` (DKIM/SPF Verified済み)
- 送信元: `noreply@qualia-learning.org`
- APIキー: `re_YuCFnqdg_64g9R4S3XaFnJuhqore3Tqc4`

---

## ① APIキー発行（ダッシュボード）

### 手順

- [ ] [Resend Dashboard](https://resend.com/api-keys) にアクセス
- [ ] **API Keys** → **Create API Key** をクリック
- [ ] 以下の設定で作成:

```
Name: qualia-prod-2025-10
Permission: Sending access (推奨)
Domain: qualia-learning.org (選択可能な場合)
```

- [ ] 作成後に表示されるキーをコピー（`re_` で始まる）

**⚠️ 重要**: キーは一度しか表示されません。必ずこの場でコピーしてください。

---

## ② Vercel 環境変数設定

### 本番環境（Production）

- [ ] Vercel Dashboard → プロジェクト → **Settings** → **Environment Variables**
- [ ] 以下2つの変数を追加（**Production** と **Preview** 両方推奨）:

```bash
RESEND_API_KEY=re_YuCFnqdg_64g9R4S3XaFnJuhqore3Tqc4
MAIL_FROM=noreply@qualia-learning.org
```

**または CLI で設定:**

```bash
vercel env add RESEND_API_KEY production
# 値を入力: re_YuCFnqdg_64g9R4S3XaFnJuhqore3Tqc4

vercel env add MAIL_FROM production
# 値を入力: noreply@qualia-learning.org
```

- [ ] 変数追加後、再デプロイ（Deployments → Redeploy）

---

## ③ ローカル環境変数設定

### .env.local 作成（開発用）

- [ ] プロジェクトルートに `.env.local` を作成:

```bash
# Resend (本番APIキー - 開発時は注意して使用)
RESEND_API_KEY=re_YuCFnqdg_64g9R4S3XaFnJuhqore3Tqc4
MAIL_FROM=noreply@qualia-learning.org
MAIL_TO_ADMIN=qualia.sikaku@gmail.com
```

**⚠️ 注意**:
- `.env.local` は `.gitignore` に含まれているため Git にコミットされません
- 本番APIキーをローカルで使う場合、誤送信に注意

### 開発専用APIキー推奨

開発環境では別のAPIキーを使用することを推奨:

```bash
# Resend で開発用キーを作成
Name: qualia-dev-2025-10
Permission: Sending access
Domain: qualia-learning.org

# .env.local に設定
RESEND_API_KEY=re_<開発用キー>
```

---

## ④ テスト送信（curl）

### 直接テスト

- [ ] ターミナルで以下を実行（`<YOUR_EMAIL>` を自分のメールアドレスに置換）:

```bash
curl -s https://api.resend.com/emails \
  -H "Authorization: Bearer re_YuCFnqdg_64g9R4S3XaFnJuhqore3Tqc4" \
  -H "Content-Type: application/json" \
  -d '{
    "from": "Qualia <noreply@qualia-learning.org>",
    "to": ["<YOUR_EMAIL>"],
    "subject": "Qualia mail test",
    "html": "<p>DKIM/SPF/DMARC OK?</p>"
  }'
```

**成功レスポンス例:**

```json
{
  "id": "49a3999c-0ce1-4ea6-ab68-afcd6dc2e794"
}
```

**エラーレスポンス例:**

```json
{
  "statusCode": 401,
  "message": "Invalid API key"
}
```

### アプリケーション経由テスト

- [ ] 開発サーバー起動:

```bash
npm run dev
```

- [ ] ブラウザで問い合わせフォームにアクセス:

```
http://localhost:3000/contact
```

- [ ] フォーム送信して2通のメール（ユーザー返信 + 管理者通知）を確認

---

## ⑤ 合格判定

### チェック項目

- [ ] **curl テスト成功**: `{"id": "..."}` が返ってくる
- [ ] **メール受信確認**: 受信トレイにメールが届く
- [ ] **DKIM/SPF確認**: メールヘッダーで認証パス確認

```
Authentication-Results: mx.google.com;
  dkim=pass header.i=@qualia-learning.org;
  spf=pass (google.com: domain of noreply@qualia-learning.org designates ... as permitted sender);
  dmarc=pass (p=NONE sp=NONE dis=NONE)
```

- [ ] **迷惑メールフォルダ確認**: 迷惑メールに入っていないか
- [ ] **アプリケーション送信確認**: 問い合わせフォームから送信成功

### 本番環境確認（Vercel）

- [ ] Vercel にデプロイ後、本番URLで問い合わせフォームテスト:

```
https://your-domain.vercel.app/contact
```

- [ ] Vercel Logs で送信ログ確認:

```
Vercel Dashboard → Deployments → (最新) → Runtime Logs
→ [Mail] Sending user auto-reply: ...
→ [Mail] Sending admin notification: ...
```

---

## ⑥ トラブルシューティング

### 問題: 401 Unauthorized

**原因**: APIキーが無効または間違っている

**解決策**:
- [ ] Resend Dashboard で APIキーが有効か確認
- [ ] 環境変数のコピペミスがないか確認
- [ ] Vercel を再デプロイ

```bash
vercel env ls  # 環境変数確認
vercel --prod  # 再デプロイ
```

### 問題: 403 Forbidden / Domain not verified

**原因**: ドメインが未認証または送信元ドメインが一致しない

**解決策**:
- [ ] Resend Dashboard → **Domains** で `qualia-learning.org` が **Verified** か確認
- [ ] `MAIL_FROM` が `noreply@qualia-learning.org` であることを確認
- [ ] DKIM/SPF レコードが正しく設定されているか確認

### 問題: メールが届かない

**原因1**: 迷惑メールフォルダに振り分けられている

**解決策**:
- [ ] 受信トレイの迷惑メールフォルダを確認
- [ ] SPF/DKIM/DMARC 認証を確認（メールヘッダー）

**原因2**: Resend の送信制限に達している

**解決策**:
- [ ] Resend Dashboard → **Usage** で送信数確認
- [ ] 無料プラン: 100通/月、有料プラン: 50,000通/月〜

### 問題: タイムアウトエラー

**原因**: Resend API レスポンスが10秒以内に返らない

**解決策**:
- [ ] Resend Status ページ確認: https://resend.com/status
- [ ] リトライ機能が動作しているかログ確認（最大2回試行）
- [ ] ネットワーク接続確認

### 問題: DKIM/SPF認証が失敗

**原因**: DNSレコードが正しく設定されていない

**解決策**:
- [ ] Resend Dashboard → **Domains** → `qualia-learning.org` → **DNS Records**
- [ ] 以下のレコードが設定されているか確認:

```
# DKIM (TXT)
resend._domainkey.qualia-learning.org → v=DKIM1; k=rsa; p=...

# SPF (TXT)
qualia-learning.org → v=spf1 include:_spf.resend.com ~all
```

- [ ] DNS 伝播待ち（最大48時間、通常5分〜1時間）
- [ ] DNS確認コマンド:

```bash
# DKIM確認
dig TXT resend._domainkey.qualia-learning.org

# SPF確認
dig TXT qualia-learning.org
```

---

## ⑦ 運用：キーローテーション・環境分離

### APIキーローテーション（推奨：3ヶ月毎）

- [ ] 新しいAPIキーを作成:

```
Name: qualia-prod-2025-01  # 年月を含める
Permission: Sending access
Domain: qualia-learning.org
```

- [ ] Vercel 環境変数を更新（新キー）
- [ ] 再デプロイして動作確認
- [ ] 旧キーを削除（Resend Dashboard）

### 環境別APIキー分離（推奨）

**本番環境:**
```bash
# Vercel Production
RESEND_API_KEY=re_YuCFnqdg_64g9R4S3XaFnJuhqore3Tqc4  # 本番用
MAIL_FROM=noreply@qualia-learning.org
```

**ステージング環境:**
```bash
# Vercel Preview
RESEND_API_KEY=re_<ステージング用キー>
MAIL_FROM=noreply@qualia-learning.org
```

**開発環境:**
```bash
# .env.local
RESEND_API_KEY=re_<開発用キー>
MAIL_FROM=noreply@qualia-learning.org
```

### モニタリング設定

**Resend Dashboard:**
- [ ] **Analytics** でメール送信数・成功率を確認
- [ ] **Webhooks** でイベント通知設定（オプション）:
  - `email.delivered`
  - `email.bounced`
  - `email.complained`

**Vercel Logs:**
- [ ] Runtime Logs で送信ログ確認:
```
[Mail] Sending user auto-reply: { to, ticketId, timestamp }
event: email_sent | status: success | messageId: ... | duration: 1234ms
```

**Sentry:**
- [ ] メール送信失敗時の自動エラー報告
- [ ] `src/lib/mail/transport.ts` のエラーハンドリング

---

## 📊 送信制限・料金

### 無料プラン
- **送信数**: 100通/月
- **送信元**: 認証済みドメインのみ
- **サポート**: コミュニティ

### 有料プラン（推奨）
- **Pro**: $20/月 → 50,000通/月
- **送信元**: 複数ドメイン対応
- **サポート**: メールサポート
- **Webhook**: イベント通知

### 現在の使用状況確認

```bash
# Resend Dashboard → Usage
https://resend.com/usage
```

---

## ✅ 最終確認チェックリスト

### 設定完了
- [ ] Resend APIキー発行済み（`re_YuCFnqdg_...`）
- [ ] Vercel 本番環境変数設定済み（`RESEND_API_KEY`, `MAIL_FROM`）
- [ ] Vercel 再デプロイ完了
- [ ] ローカル `.env.local` 設定済み

### テスト完了
- [ ] curl テストで `{"id": "..."}` 取得
- [ ] メール受信確認（受信トレイ）
- [ ] DKIM/SPF 認証パス確認
- [ ] 問い合わせフォームから送信成功（ローカル）
- [ ] 問い合わせフォームから送信成功（本番）

### 監視設定
- [ ] Resend Analytics 確認
- [ ] Vercel Logs 確認
- [ ] Sentry エラー監視有効

---

**設定完了！📧**

Qualiaアプリケーションから本番メール送信が可能になりました。

---

**作成日**: 2025年10月16日
**最終更新**: 2025年10月16日
**APIキー**: `re_YuCFnqdg_64g9R4S3XaFnJuhqore3Tqc4`
**ドメイン**: `qualia-learning.org`
