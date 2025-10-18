# Qualia 問い合わせフォーム - セットアップガイド

## 📋 概要

このガイドでは、Resend を使用して問い合わせフォームからユーザーへの自動返信と運営への通知を自動化する方法を説明します。

**使用ドメイン**: `qualia-learning.org`
**送信ドメイン**: `send.qualia-learning.org` (Resend verified)
**送信元アドレス**: `no-reply@qualia-learning.org`

## 🎯 前提条件

以下が完了している必要があります：

- ✅ Cloudflare で `qualia-learning.org` ドメインを管理
- ✅ Resend でドメイン認証済み (`send.qualia-learning.org`)
- ✅ SPF/DKIM/DMARC レコード設定済み
- ✅ Resend ダッシュボードでドメインが「Verified」状態

## 📦 必要なパッケージのインストール

```bash
npm install zod resend
```

## ⚙️ 環境変数の設定

### 1. `.env` ファイルを作成

プロジェクトルートに `.env` ファイルを作成します：

```bash
cp .env.example .env
```

### 2. Resend APIキーを取得

1. https://resend.com/api-keys にアクセス
2. 「Create API Key」をクリック
3. 名前を入力（例: `Qualia Production`）
4. 「Full Access」を選択
5. 生成されたAPIキーをコピー

### 3. `.env` ファイルを編集

```env
# 必須
RESEND_API_KEY=re_your_actual_api_key_here

# 送信元メールアドレス（認証済みドメインを使用）
MAIL_FROM="Qualia <no-reply@qualia-learning.org>"

# 管理者通知先
MAIL_TO_ADMIN="qualia.sikaku@gmail.com"

# オプション（スパム対策）
# NEXT_PUBLIC_RECAPTCHA_KEY=6Lxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
# RECAPTCHA_SECRET=6Lxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
```

**重要**: `MAIL_FROM` のドメイン部分（`@qualia-learning.org`）は、Resend で認証済みのドメインと一致させてください。

## 🔧 DNS設定の確認

### Cloudflare での設定確認

Resend のドメイン認証には以下のDNSレコードが必要です。Cloudflare で以下が設定されていることを確認してください：

#### 1. SPF レコード（TXTレコード）

```
Type: TXT
Name: send または send.qualia-learning.org
Value: v=spf1 include:amazonses.com include:_spf.resend.com ~all
```

#### 2. DKIM レコード（TXTレコード）

```
Type: TXT
Name: resend._domainkey.send
Value: [Resend ダッシュボードに表示される長い文字列]
```

#### 3. DMARC レコード（TXTレコード・推奨）

```
Type: TXT
Name: _dmarc.send
Value: v=DMARC1; p=none; rua=mailto:qualia.sikaku@gmail.com
```

### Resend での確認

1. https://resend.com/domains にアクセス
2. `send.qualia-learning.org` のステータスが「Verified」であることを確認
3. 「Verified」でない場合は「Verify」ボタンをクリック

**注意**: DNS変更の反映には最大48時間かかる場合がありますが、通常は数分〜数時間です。

## 🚀 起動とテスト

### 1. 開発サーバーを起動

```bash
npm run dev
```

### 2. 問い合わせフォームにアクセス

ブラウザで以下にアクセス：

```
http://localhost:3000/contact
```

### 3. テスト送信

フォームに以下を入力：

- **お名前**: テスト太郎
- **メールアドレス**: 自分のメールアドレス
- **お問い合わせ内容**: これはテストメッセージです。

「送信する」をクリック。

### 4. 確認事項

✅ ブラウザに「送信しました」というメッセージが表示される
✅ 入力したメールアドレスに自動返信が届く
✅ `qualia.sikaku@gmail.com` に通知メールが届く
✅ Resend ダッシュボードの「Emails」に送信記録が表示される

## 📊 Resend ダッシュボードでの確認

### Emails ログの確認

1. https://resend.com/emails にアクセス
2. 送信したメールのステータスを確認：
   - ✅ `delivered`: 配信成功
   - ⚠️ `bounced`: メールアドレスが無効
   - 🚫 `complained`: スパム報告された
   - 📖 `opened`: メールが開封された（トラッキング有効時）

### ログの見方

```json
{
  "id": "4ef2d6f3-6e5d-4c3a-9f8a-1234567890ab",
  "status": "delivered",
  "from": "no-reply@qualia-learning.org",
  "to": ["user@example.com"],
  "subject": "【Qualia】お問い合わせを受け付けました",
  "created_at": "2025-10-16T12:34:56.789Z"
}
```

## 🐛 トラブルシューティング

### メールが届かない

#### 1. SPF/DKIMが正しく設定されているか確認

オンラインツールで確認：

- SPF: https://mxtoolbox.com/spf.aspx
- DKIM: https://mxtoolbox.com/dkim.aspx

入力例:
- ドメイン: `send.qualia-learning.org`
- セレクター（DKIM): `resend`

#### 2. 迷惑メールフォルダを確認

初回送信時は迷惑メールに入る可能性があります。
受信トレイに移動することで、次回から正常に届くようになります。

#### 3. Resend のステータスを確認

- ダッシュボードの「Emails」でエラーメッセージを確認
- `bounced` の場合はメールアドレスが無効
- `failed` の場合はDNS設定を再確認

#### 4. サーバーログを確認

ターミナルで以下のようなログが出力されているか確認：

```bash
[Mail] Sending user auto-reply: { to: 'user@example.com', timestamp: '...' }
{"event":"email_sent","type":"user_auto_reply","status":"success","messageId":"..."}
```

### 503 エラーが返る

**原因**: `RESEND_API_KEY` が `.env` に設定されていない

**解決方法**:
1. `.env` ファイルに `RESEND_API_KEY` を追加
2. サーバーを再起動（`Ctrl+C` → `npm run dev`）

### 429 エラーが返る

**原因**: レート制限に引っかかった（5分間に3回まで）

**解決方法**:
- 5分待ってから再度試す
- 開発中は `src/lib/security/rate-limit.ts` の `maxRequests` を増やす（本番では戻す）

### Fromドメインが一致しないエラー

**原因**: `MAIL_FROM` のドメインが Resend で認証されていない

**解決方法**:
1. Resend ダッシュボードでドメインが「Verified」であることを確認
2. `.env` の `MAIL_FROM` を認証済みドメインに変更
3. サーバーを再起動

## 📝 本番環境での運用

### 迷惑メール対策のベストプラクティス

1. **差出人名を明確にする**
   ```env
   MAIL_FROM="Qualia サポート <no-reply@qualia-learning.org>"
   ```

2. **本文に必要な情報を含める**
   - 配信停止方法や連絡先を明記
   - テンプレートは既に対応済み

3. **短縮URLを避ける**
   - bit.ly などの短縮URLは使わない
   - 完全なURLを記載

4. **画像や添付ファイルを最小限に**
   - HTML メールはシンプルに
   - 大きな画像は避ける

5. **DMARCポリシーを設定**
   ```
   v=DMARC1; p=quarantine; rua=mailto:qualia.sikaku@gmail.com
   ```
   - `p=none`: レポートのみ（現在の設定）
   - `p=quarantine`: 疑わしいメールを迷惑メールフォルダへ
   - `p=reject`: 疑わしいメールを拒否（最も厳格）

### Resend の送信上限

| プラン | 月間送信数 | 料金 |
|--------|-----------|------|
| Free | 100通 | $0 |
| Pro | 50,000通 | $20/月 |
| Business | カスタム | カスタム |

現在の使用量は Resend ダッシュボードで確認できます。

## 🧪 テストスクリプト

### package.json にスクリプトを追加

```json
{
  "scripts": {
    "test:mail": "echo 'メール送信テスト: http://localhost:3000/contact でフォームから送信してください。\nResend ダッシュボードのログを確認: https://resend.com/emails'"
  }
}
```

### 実行

```bash
npm run test:mail
```

##  📚 ファイル構成

```
qualia/
├── src/
│   ├── app/
│   │   ├── contact/
│   │   │   └── page.tsx              # 問い合わせフォーム画面
│   │   └── api/
│   │       └── contact/
│   │           └── route.ts          # API エンドポイント
│   └── lib/
│       ├── mail/
│       │   ├── transport.ts          # メール送信層（Resend統合）
│       │   └── templates.ts          # メールテンプレート
│       ├── security/
│       │   └── rate-limit.ts         # レート制限ユーティリティ
│       ├── utils/
│       │   └── recaptcha.ts          # reCAPTCHA v3 検証
│       └── logs/
│           └── mail.ts               # メールログユーティリティ
├── .env.example                      # 環境変数サンプル
├── .env                              # 実際の環境変数（Git除外）
└── CONTACT_SETUP.md                  # このファイル
```

## 🔐 セキュリティチェックリスト

- [ ] `RESEND_API_KEY` は `.env` に設定し、Git にコミットしない
- [ ] `.gitignore` に `.env` が含まれている
- [ ] Resend のドメインが「Verified」状態
- [ ] SPF/DKIM/DMARC レコードが設定済み
- [ ] レート制限が有効（5分間に3回）
- [ ] サーバーサイドでバリデーション実施
- [ ] クライアントから API キーが露出していない

## 📞 サポート

問題が発生した場合：

1. このガイドのトラブルシューティングセクションを確認
2. サーバーログとResend ダッシュボードのログを確認
3. [Resend ドキュメント](https://resend.com/docs)を参照

---

**作成日**: 2025年10月16日
**対象ドメイン**: qualia-learning.org
**送信ドメイン**: send.qualia-learning.org
