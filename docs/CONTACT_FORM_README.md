# 問い合わせフォーム機能 - 実装ドキュメント

## 概要

Qualiaの問い合わせフォーム機能は、ユーザーからの問い合わせを受け付け、自動的にユーザーと管理者の両方にメールを送信するシステムです。

## アーキテクチャ

```
┌─────────────────┐
│  Contact Form   │ (/contact)
│   (Client)      │
└────────┬────────┘
         │ POST
         ▼
┌─────────────────┐
│   API Route     │ (/api/contact)
│  - Validation   │
│  - Rate Limit   │
│  - reCAPTCHA    │
└────────┬────────┘
         │
         ├──────────────┬──────────────┐
         ▼              ▼              ▼
┌──────────────┐ ┌──────────────┐ ┌──────────────┐
│ User         │ │ Admin        │ │ Audit Log    │
│ Auto-Reply   │ │ Notification │ │ (JSON)       │
└──────────────┘ └──────────────┘ └──────────────┘
         │              │
         └──────┬───────┘
                ▼
         ┌─────────────┐
         │   Resend    │
         │   (Email)   │
         └─────────────┘
```

## ファイル構成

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
│       └── security/
│           └── rate-limit.ts         # レート制限ユーティリティ
├── docs/
│   ├── MAIL_SETUP_GUIDE.md          # セットアップガイド
│   └── CONTACT_FORM_README.md       # このファイル
└── .env.example                      # 環境変数サンプル
```

## 機能仕様

### 1. フォームバリデーション

**クライアント側（リアルタイム）**
- 名前: 1〜80文字、必須
- メールアドレス: RFC準拠、必須
- メッセージ: 10〜2000文字、必須

**サーバー側（zod）**
- 同じルールを再検証
- バリデーションエラー時は400レスポンス

### 2. セキュリティ

**レート制限**
- 同一IPから5分間に3回まで
- 超過時は429レスポンス
- メモリベース（将来Upstash Redisに移行可能）

**CSRF対策**
- Next.js App Routerのデフォルト保護
- API Routeはサーバーサイドのみ

**reCAPTCHA v3（オプション）**
- 環境変数が設定されている場合のみ有効
- スコア0.5未満は拒否
- 未設定の場合はスキップ（開発環境用）

### 3. メール送信

**ユーザー宛自動返信**
- 件名: 「お問い合わせを受け付けました - Qualia」
- 内容: 受領確認 + 回答時間の目安（1〜2営業日）
- フォーマット: text + HTML

**管理者宛通知**
- 宛先: `MAIL_TO_ADMIN`（デフォルト: qualia.sikaku@gmail.com）
- 件名: 「【Qualia】新規お問い合わせ - [名前] 様」
- 内容: 送信者情報 + メッセージ本文
- フォーマット: text + HTML

**送信フロー**
1. 両方のメールを並行送信（`Promise.all`）
2. どちらか一方でも失敗した場合は500エラー
3. タイムアウト時は最大1回リトライ（10秒タイムアウト）

### 4. 監査ログ

すべての送信結果がJSON形式でサーバーログに出力されます：

```json
{
  "event": "email_sent",
  "type": "user_auto_reply",
  "status": "success",
  "to": "user@example.com",
  "messageId": "abc123",
  "error": null,
  "duration": 1234,
  "attempts": 1,
  "timestamp": "2025-10-16T12:34:56.789Z"
}
```

将来的にはデータベースに保存可能な設計です。

## API仕様

### POST /api/contact

**リクエスト**
```json
{
  "name": "山田太郎",
  "email": "yamada@example.com",
  "message": "問い合わせ内容...",
  "recaptchaToken": "optional_token"
}
```

**レスポンス**

**成功（200 OK）**
```json
{
  "success": true,
  "message": "お問い合わせを受け付けました"
}
```

**バリデーションエラー（400 Bad Request）**
```json
{
  "error": "バリデーションエラーが発生しました",
  "details": [
    {
      "field": "email",
      "message": "有効なメールアドレスを入力してください"
    }
  ]
}
```

**レート制限超過（429 Too Many Requests）**
```json
{
  "error": "送信回数が上限に達しました。しばらく時間をおいてから再度お試しください。",
  "resetAt": "2025-10-16T12:40:00.000Z"
}
```

**サービス未設定（503 Service Unavailable）**
```json
{
  "error": "メール送信サービスが設定されていません"
}
```

**サーバーエラー（500 Internal Server Error）**
```json
{
  "error": "サーバーエラーが発生しました。しばらく時間をおいてから再度お試しください。"
}
```

## 環境変数

| 変数名 | 必須 | デフォルト値 | 説明 |
|--------|------|-------------|------|
| `RESEND_API_KEY` | ✅ | - | Resend APIキー |
| `MAIL_FROM` | ⚠️ | `Qualia <no-reply@example.com>` | 送信元アドレス（認証済みドメイン） |
| `MAIL_TO_ADMIN` | ⚠️ | `qualia.sikaku@gmail.com` | 管理者通知先 |
| `NEXT_PUBLIC_RECAPTCHA_KEY` | ❌ | - | reCAPTCHA v3 サイトキー |
| `RECAPTCHA_SECRET` | ❌ | - | reCAPTCHA v3 シークレット |

## セットアップ手順

詳細は [MAIL_SETUP_GUIDE.md](./MAIL_SETUP_GUIDE.md) を参照してください。

### クイックスタート

1. **必要なパッケージをインストール**
   ```bash
   npm install zod resend
   ```

2. **Resend APIキーを取得**
   - https://resend.com/ でアカウント作成
   - APIキーを発行

3. **ドメイン認証（本番環境のみ）**
   - ResendにドメインQを追加
   - SPF/DKIMレコードをDNSに設定
   - 認証完了を確認

4. **環境変数を設定**
   ```bash
   cp .env.example .env
   ```

   `.env` を編集:
   ```env
   RESEND_API_KEY=re_your_actual_api_key_here
   MAIL_FROM="Qualia <no-reply@your-domain.com>"
   MAIL_TO_ADMIN="qualia.sikaku@gmail.com"
   ```

5. **開発サーバーを起動**
   ```bash
   npm run dev
   ```

6. **テスト**
   - http://localhost:3000/contact にアクセス
   - フォームに入力して送信
   - メールが届くことを確認

## トラブルシューティング

### メールが届かない

**症状**: フォーム送信は成功するが、メールが届かない

**確認事項**:
1. `.env` の `RESEND_API_KEY` が正しいか
2. `MAIL_FROM` のドメインが認証済みか（Resendダッシュボードで確認）
3. 迷惑メールフォルダを確認
4. Resend ダッシュボードの「Logs」でステータス確認
5. サーバーログでエラーメッセージを確認

### 503 エラーが返る

**原因**: `RESEND_API_KEY` が設定されていない

**解決方法**:
1. `.env` ファイルに `RESEND_API_KEY` を追加
2. サーバーを再起動

### 429 エラーが返る

**原因**: レート制限に引っかかった（5分間に3回）

**解決方法**:
- 5分待つ
- 開発中は `src/lib/security/rate-limit.ts` の `maxRequests` を増やす（本番では戻す）

### バリデーションエラーが消えない

**原因**: クライアントとサーバーでバリデーションルールが異なる

**解決方法**:
- `src/app/contact/page.tsx` の `validateField` 関数を確認
- `src/app/api/contact/route.ts` の `contactFormSchema` を確認
- 両方のルールが一致していることを確認

## テスト

### 手動テスト

1. **正常系**
   - 有効な値でフォーム送信 → 成功メッセージ表示
   - ユーザーと管理者の両方にメール送信

2. **異常系**
   - 空欄で送信 → バリデーションエラー表示
   - 不正なメールアドレス → エラー表示
   - 5分に4回送信 → 429エラー

3. **エッジケース**
   - 80文字の名前 → 成功
   - 81文字の名前 → エラー
   - 10文字のメッセージ → 成功
   - 9文字のメッセージ → エラー

### ユニットテスト（今後実装予定）

```typescript
// 例: src/lib/mail/templates.test.ts
import { generateUserAutoReply } from './templates';

test('generates valid email template', () => {
  const result = generateUserAutoReply({
    name: 'テスト太郎',
    email: 'test@example.com',
    message: 'これはテストです',
  });

  expect(result.subject).toContain('Qualia');
  expect(result.text).toContain('テスト太郎');
  expect(result.html).toContain('これはテストです');
});
```

## パフォーマンス

- **平均レスポンスタイム**: 1〜2秒（メール送信含む）
- **タイムアウト**: 10秒（リトライ含めて最大20秒）
- **同時実行**: ユーザー・管理者メールを並行送信（`Promise.all`）

## 将来の改善案

1. **Redis でのレート制限**
   - Upstash Redis を使用して分散環境対応
   - より精緻な制限（ユーザーごと、IPごと、グローバルなど）

2. **データベースログ**
   - 問い合わせ履歴をPrismaで保存
   - 管理画面で問い合わせ一覧表示
   - 回答ステータス管理（未対応/対応中/完了）

3. **メールキュー**
   - BullMQ や SQS を使用した非同期送信
   - リトライ戦略の改善
   - 送信失敗時の通知

4. **テンプレートエンジン**
   - Handlebars や Mustache で柔軟なテンプレート
   - 多言語対応

5. **添付ファイル対応**
   - 画像やPDFの添付
   - ファイルサイズ制限
   - ウイルススキャン

6. **返信機能**
   - 管理画面から直接返信
   - スレッド管理
   - チケットシステム化

## ライセンス

このプロジェクトは株式会社井上技研の所有物です。

## サポート

問題が発生した場合:
1. このREADMEとセットアップガイドを確認
2. サーバーログを確認
3. Resend ダッシュボードのLogsを確認
4. GitHub Issuesで報告

---

**最終更新日**: 2025年10月16日
