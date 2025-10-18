# Resend メール送信クイックテスト

## ✅ テスト結果（2025-10-16）

**APIキー**: `re_YuCFnqdg_64g9R4S3XaFnJuhqore3Tqc4`
**ドメイン**: `qualia-learning.org`
**送信元**: `noreply@qualia-learning.org`
**テスト送信先**: `qualia.sikaku@gmail.com`

### 送信テスト実行結果

```bash
curl -s https://api.resend.com/emails \
  -H "Authorization: Bearer re_YuCFnqdg_64g9R4S3XaFnJuhqore3Tqc4" \
  -H "Content-Type: application/json" \
  -d '{
    "from": "Qualia <noreply@qualia-learning.org>",
    "to": ["qualia.sikaku@gmail.com"],
    "subject": "Qualia mail test",
    "html": "<p>DKIM/SPF/DMARC OK?</p>"
  }'
```

**レスポンス**:
```json
{
  "id": "520d27a3-cacd-4a7d-a1f7-a3b78f296c5c"
}
```

✅ **ステータス**: 成功（メールID取得）

---

## 📧 環境変数設定

### Vercel（本番環境）

```bash
# Environment Variables に設定
RESEND_API_KEY=re_YuCFnqdg_64g9R4S3XaFnJuhqore3Tqc4
MAIL_FROM=noreply@qualia-learning.org
MAIL_TO_ADMIN=qualia.sikaku@gmail.com
```

### ローカル（.env.local）

```bash
# プロジェクトルートに作成
RESEND_API_KEY=re_YuCFnqdg_64g9R4S3XaFnJuhqore3Tqc4
MAIL_FROM=noreply@qualia-learning.org
MAIL_TO_ADMIN=qualia.sikaku@gmail.com
```

---

## 🧪 動作確認手順

### 1. ローカル開発環境

```bash
# 1. 環境変数設定
echo 'RESEND_API_KEY=re_YuCFnqdg_64g9R4S3XaFnJuhqore3Tqc4' >> .env.local
echo 'MAIL_FROM=noreply@qualia-learning.org' >> .env.local
echo 'MAIL_TO_ADMIN=qualia.sikaku@gmail.com' >> .env.local

# 2. 開発サーバー起動
npm run dev

# 3. ブラウザでアクセス
open http://localhost:3000/contact

# 4. フォーム送信してメール確認
```

**期待結果**:
- ✅ ユーザー宛て自動返信メール受信
- ✅ 管理者宛て通知メール受信（qualia.sikaku@gmail.com）
- ✅ コンソールログで送信成功確認

### 2. 本番環境（Vercel）

```bash
# 1. Vercel環境変数設定
vercel env add RESEND_API_KEY production
# 値: re_YuCFnqdg_64g9R4S3XaFnJuhqore3Tqc4

vercel env add MAIL_FROM production
# 値: noreply@qualia-learning.org

vercel env add MAIL_TO_ADMIN production
# 値: qualia.sikaku@gmail.com

# 2. 本番デプロイ
vercel --prod

# 3. 本番URLでテスト
open https://your-domain.vercel.app/contact
```

---

## 🔍 確認ポイント

### メール受信確認

- [ ] **受信トレイ**: メールが届いているか
- [ ] **迷惑メールフォルダ**: 迷惑メール判定されていないか
- [ ] **DKIM/SPF認証**: メールヘッダーで確認

```
Authentication-Results:
  dkim=pass header.i=@qualia-learning.org;
  spf=pass smtp.mailfrom=qualia-learning.org;
  dmarc=pass
```

### ログ確認

**ローカル開発環境（コンソール）**:
```
[Mail] Sending user auto-reply: { to, ticketId, timestamp }
event: email_sent | type: user_auto_reply | status: success | messageId: xxx
```

**Vercel（Runtime Logs）**:
```
Vercel Dashboard → Deployments → (最新) → Runtime Logs
→ [Mail] Sending user auto-reply: ...
→ event: email_sent | status: success
```

**Resend Dashboard**:
```
https://resend.com/emails
→ 送信履歴で "Delivered" 確認
```

---

## ⚡ トラブルシューティング

### 問題: 401 Unauthorized

```json
{"statusCode": 401, "message": "Invalid API key"}
```

**解決策**:
- APIキーのコピペミス確認
- 環境変数名確認（`RESEND_API_KEY`）
- Vercel再デプロイ

### 問題: 403 Forbidden

```json
{"statusCode": 403, "message": "Domain not verified"}
```

**解決策**:
- `MAIL_FROM` が `noreply@qualia-learning.org` であることを確認
- Resend Dashboard でドメイン認証状態確認
- DKIM/SPFレコード確認

### 問題: メールが届かない

**チェックリスト**:
- [ ] 迷惑メールフォルダ確認
- [ ] Resend Dashboard で送信状態確認（Bounced/Delivered）
- [ ] メールアドレスのタイプミス確認
- [ ] Resend 送信制限確認（無料: 100通/月）

---

## 📊 Resend ダッシュボード

### 確認項目

1. **Emails**: 送信履歴
   - https://resend.com/emails
   - ステータス: Delivered / Bounced / Complained

2. **Analytics**: 送信統計
   - https://resend.com/analytics
   - 送信数、開封率、クリック率

3. **Domains**: ドメイン設定
   - https://resend.com/domains
   - DKIM/SPF認証状態

4. **API Keys**: キー管理
   - https://resend.com/api-keys
   - キーの作成・削除・ローテーション

5. **Usage**: 使用量
   - https://resend.com/usage
   - 月間送信数、制限確認

---

## 📝 次のステップ

### 完了事項
- ✅ Resend APIキー設定完了
- ✅ curl テスト成功（メールID: 520d27a3-cacd-4a7d-a1f7-a3b78f296c5c）
- ✅ ドメイン認証確認済み
- ✅ 環境変数テンプレート作成

### 残タスク
- [ ] Vercel 本番環境変数設定
- [ ] 本番環境でのメール送信テスト
- [ ] 受信メールのDKIM/SPF確認
- [ ] Webhook設定（オプション）
- [ ] モニタリング設定（Sentry連携）

---

**テスト実施日**: 2025年10月16日
**テスト実施者**: Claude Code
**ステータス**: ✅ 成功
