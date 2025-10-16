# メール送信機能セットアップガイド

このガイドでは、Qualiaの問い合わせフォームからメールを自動送信するための設定方法を説明します。

## 目次

1. [パターンA: Resend を使用した自動送信（推奨）](#パターンa-resend-を使用した自動送信推奨)
2. [パターンB: Gmail 自動返信設定](#パターンb-gmail-自動返信設定)

---

## パターンA: Resend を使用した自動送信（推奨）

Resendは、開発者向けのメール配信サービスで、シンプルなAPIと優れた配信率が特徴です。

### 前提条件

- 独自ドメインを所有していること（例: `qualia.jp`）
- ドメインのDNS設定を変更できる権限があること

### ステップ1: Resend アカウント作成とAPIキー発行

1. **Resend にサインアップ**
   - https://resend.com/ にアクセス
   - 「Get Started」をクリック
   - GitHubまたはメールアドレスでアカウント作成

2. **APIキーを発行**
   - ログイン後、「API Keys」セクションに移動
   - 「Create API Key」をクリック
   - 名前を入力（例: `Qualia Production`）
   - 権限は「Sending access」を選択
   - 生成されたAPIキーをコピー（後で使用）
   - ⚠️ **重要**: APIキーは一度しか表示されません。安全な場所に保存してください

### ステップ2: ドメイン認証（SPF/DKIM設定）

メールが迷惑メールフォルダに入らないよう、ドメイン認証が必須です。

1. **Resend にドメインを追加**
   - Resend ダッシュボードで「Domains」セクションに移動
   - 「Add Domain」をクリック
   - 使用するドメインを入力（例: `qualia.jp`）
   - 「Add」をクリック

2. **DNS レコードを設定**

   Resendが提供する以下のDNSレコードを、ドメイン管理画面で設定します：

   **SPF レコード（TXTレコード）**
   ```
   Type: TXT
   Name: @ (またはドメインのルート)
   Value: v=spf1 include:resend.com ~all
   ```

   **DKIM レコード（TXTレコード）**
   ```
   Type: TXT
   Name: resend._domainkey
   Value: [Resendが提供する長い文字列]
   ```

   **DMARC レコード（任意だが推奨）**
   ```
   Type: TXT
   Name: _dmarc
   Value: v=DMARC1; p=none; rua=mailto:qualia.sikaku@gmail.com
   ```

3. **DNS の設定方法（お名前.com の例）**
   - お名前.com にログイン
   - 「DNS設定/転送設定」を選択
   - 対象ドメインの「DNS設定」をクリック
   - 「DNSレコード設定」で「追加」
   - 上記のレコードを1つずつ追加
   - 設定を保存

4. **認証確認**
   - DNS設定後、最大48時間待つ（通常は数分〜数時間で反映）
   - Resend ダッシュボードで「Verify」ボタンをクリック
   - ステータスが「Verified」になれば完了

### ステップ3: 環境変数の設定

プロジェクトの `.env` ファイルに以下を追加：

```bash
# Resend API Key（ステップ1で発行したもの）
RESEND_API_KEY=re_xxxxxxxxxxxxxxxxxxxxxxxxxx

# 送信元メールアドレス（認証済みドメインを使用）
MAIL_FROM="Qualia <no-reply@qualia.jp>"

# 管理者の通知先メールアドレス
MAIL_TO_ADMIN="qualia.sikaku@gmail.com"
```

⚠️ **重要なポイント**:
- `MAIL_FROM` のドメイン部分（`@qualia.jp`）は、ステップ2で認証したドメインと一致させる
- 認証されていないドメインからは送信できません

### ステップ4: 動作テスト

1. **開発サーバーを起動**
   ```bash
   npm run dev
   ```

2. **問い合わせフォームにアクセス**
   - http://localhost:3000/contact を開く

3. **テスト送信**
   - フォームに以下を入力:
     - 名前: `テスト太郎`
     - メールアドレス: 自分のメールアドレス
     - メッセージ: `これはテストメッセージです。`
   - 「送信する」をクリック

4. **確認**
   - ✅ ブラウザに「送信しました」と表示される
   - ✅ 入力したメールアドレスに自動返信が届く
   - ✅ 管理者メールアドレス（`MAIL_TO_ADMIN`）に通知が届く
   - ✅ Resend ダッシュボードの「Logs」に送信記録が表示される

### ステップ5: ログ確認

**Resend ダッシュボードでの確認**
1. Resend にログイン
2. 「Logs」セクションに移動
3. 送信したメールのステータスを確認:
   - `delivered`: 配信成功
   - `bounced`: アドレスが無効
   - `complained`: スパム報告された
   - `opened`: メールが開封された（トラッキング有効時）

**サーバーログでの確認**
```bash
# ターミナルで以下のようなログが出力される
[Mail] Sending user auto-reply: { to: 'user@example.com', timestamp: '...' }
{"event":"email_sent","type":"user_auto_reply","status":"success",...}
{"event":"contact_form_submitted","status":"success",...}
```

### トラブルシューティング

**メールが届かない場合**

1. **DNSが正しく設定されているか確認**
   - https://mxtoolbox.com/spf.aspx でSPFレコードを確認
   - https://mxtoolbox.com/dkim.aspx でDKIMレコードを確認

2. **迷惑メールフォルダを確認**
   - 初回送信時は迷惑メールに入る可能性あり

3. **Resend のステータスを確認**
   - ダッシュボードの「Logs」でエラーメッセージを確認

4. **API キーが正しいか確認**
   - `.env` ファイルの `RESEND_API_KEY` を再確認
   - スペースや改行が入っていないか確認

**503 エラーが返る場合**
- `RESEND_API_KEY` が `.env` に設定されていない
- サーバーを再起動して環境変数を読み込む

**429 エラーが返る場合**
- レート制限に引っかかっている（5分間に3回まで）
- 5分待ってから再度試す

---

## パターンB: Gmail 自動返信設定

Gmailに届いた問い合わせメールに対して、自動返信を設定する方法です。
**注意**: この方法では、問い合わせフォーム経由ではなく、直接Gmailに届いたメールに対してのみ機能します。

### パターンB-1: Gmailフィルタ + 自動返信（推奨）

#### 前提条件
- Gmail アカウント（qualia.sikaku@gmail.com）
- 問い合わせメールが特定の条件で識別できること

#### 設定手順

1. **返信テンプレートを作成**

   a. Gmailを開く

   b. 「設定」（歯車アイコン）→「すべての設定を表示」をクリック

   c. 「詳細」タブを開く

   d. 「テンプレート」を「有効にする」

   e. 「変更を保存」をクリック

   f. Gmailのメイン画面に戻り、「作成」をクリック

   g. 以下の内容を入力:

   **件名**: お問い合わせを受け付けました - Qualia

   **本文**:
   ```
   お問い合わせいただきありがとうございます。

   この度は、Qualiaへお問い合わせいただき、誠にありがとうございます。
   ご連絡いただいた内容は確認次第、1〜2営業日以内にご返信させていただきます。

   お急ぎの場合は、再度ご連絡いただけますと幸いです。

   ━━━━━━━━━━━━━━━━━━━━━━━━
   Qualia（クオリア）
   運営：株式会社井上技研
   お問い合わせ：qualia.sikaku@gmail.com
   ━━━━━━━━━━━━━━━━━━━━━━━━

   ※このメールは自動送信されています。
   ```

   h. メール作成ウィンドウの右下「︙」（その他のオプション）をクリック

   i. 「テンプレート」→「下書きをテンプレートとして保存」→「新しいテンプレートとして保存」

   j. テンプレート名を入力（例: `問い合わせ自動返信`）

   k. メール作成ウィンドウを閉じる（保存しない）

2. **フィルタを作成**

   a. Gmailの検索ボックス横の「フィルタを作成」アイコンをクリック

   b. フィルタ条件を設定:
   ```
   To: qualia.sikaku@gmail.com
   件名: 問い合わせ または お問い合わせ
   ```
   （実際の問い合わせメールの特徴に合わせて調整）

   c. 「フィルタを作成」をクリック

   d. 「テンプレートを送信」にチェック

   e. 先ほど作成したテンプレートを選択

   f. 「フィルタを作成」をクリック

3. **テスト**

   a. 別のメールアドレスから `qualia.sikaku@gmail.com` 宛に、件名に「お問い合わせ」を含むメールを送信

   b. 数秒〜数分以内に自動返信が届くことを確認

#### 注意点

- **全ての受信メールに返信される可能性**
  フィルタ条件が広すぎると、意図しないメールにも返信されるため、条件を慎重に設定してください

- **同じスレッドに複数回返信される**
  標準のGmailフィルタでは、同じスレッドに何度もメールが来ると、その都度返信されます

- **送信上限**
  Gmailには1日あたりの送信上限があります（通常アカウント: 500通/日）

### パターンB-2: Google Apps Script で自動返信

より高度な制御が必要な場合は、Google Apps Scriptを使用します。

#### 設定手順

1. **Apps Script プロジェクトを作成**

   a. https://script.google.com/ にアクセス

   b. 「新しいプロジェクト」をクリック

   c. プロジェクト名を変更（例: `Qualia問い合わせ自動返信`）

2. **スクリプトを記述**

   以下のコードを貼り付け:

   ```javascript
   function autoReplyToInquiries() {
     const REPLY_LABEL_NAME = '自動返信済み'; // 既に返信したメールを識別
     const INQUIRY_LABEL_NAME = '問い合わせ'; // 問い合わせメールのラベル

     // ラベルを取得（なければ作成）
     let replyLabel = GmailApp.getUserLabelByName(REPLY_LABEL_NAME);
     if (!replyLabel) {
       replyLabel = GmailApp.createLabel(REPLY_LABEL_NAME);
     }

     let inquiryLabel = GmailApp.getUserLabelByName(INQUIRY_LABEL_NAME);
     if (!inquiryLabel) {
       inquiryLabel = GmailApp.createLabel(INQUIRY_LABEL_NAME);
     }

     // 「問い合わせ」ラベルが付いていて、未返信のメールを検索
     const threads = GmailApp.search(`label:${INQUIRY_LABEL_NAME} -label:${REPLY_LABEL_NAME} is:unread`);

     threads.forEach(thread => {
       const messages = thread.getMessages();
       const firstMessage = messages[0];
       const sender = firstMessage.getReplyTo() || firstMessage.getFrom();

       // 自動返信メッセージ
       const subject = 'お問い合わせを受け付けました - Qualia';
       const body = `
   お問い合わせいただきありがとうございます。

   この度は、Qualiaへお問い合わせいただき、誠にありがとうございます。
   ご連絡いただいた内容は確認次第、1〜2営業日以内にご返信させていただきます。

   お急ぎの場合は、再度ご連絡いただけますと幸いです。

   ━━━━━━━━━━━━━━━━━━━━━━━━
   Qualia（クオリア）
   運営：株式会社井上技研
   お問い合わせ：qualia.sikaku@gmail.com
   ━━━━━━━━━━━━━━━━━━━━━━━━

   ※このメールは自動送信されています。
   `;

       // 返信送信
       try {
         thread.reply(body, {
           from: 'qualia.sikaku@gmail.com',
           name: 'Qualia',
           subject: subject
         });

         // ラベルを付けて既読にする
         thread.addLabel(replyLabel);
         thread.markRead();

         Logger.log(`自動返信送信完了: ${sender}`);
       } catch (error) {
         Logger.log(`エラー: ${error.message}`);
       }
     });
   }
   ```

3. **トリガーを設定**

   a. スクリプトエディタで「時計」アイコン（トリガー）をクリック

   b. 「トリガーを追加」をクリック

   c. 以下を設定:
   - 実行する関数: `autoReplyToInquiries`
   - イベントのソース: `時間主導型`
   - 時間ベースのトリガー: `分ベースのタイマー`
   - 時間の間隔: `5分おき` または `10分おき`

   d. 「保存」をクリック

4. **権限を承認**

   a. 初回実行時、権限の許可を求められます

   b. 「権限を確認」→ Googleアカウントを選択

   c. 「詳細」→「（プロジェクト名）に移動」

   d. 「許可」をクリック

5. **Gmailでラベルを設定**

   a. 問い合わせメールが届いたら、手動またはフィルタで「問い合わせ」ラベルを付ける

   b. スクリプトが実行されると、自動返信が送られ「自動返信済み」ラベルが付く

#### 注意点

- **同一スレッドへの重複送信を防止**
  上記スクリプトでは「自動返信済み」ラベルで管理しているため、同じスレッドに複数回返信されません

- **Gmail送信上限**
  通常のGmailアカウント: 500通/日
  Google Workspace: 2,000通/日

- **迷惑メール対策**
  - 差出人名を明確にする（`Qualia`）
  - 本文に必ず配信停止方法や連絡先を記載
  - 短縮URLを避ける
  - 画像や大きな添付ファイルを入れない

---

## まとめ

### パターンA（Resend）の利点
- ✅ 自動化が完全
- ✅ 配信率が高い（SPF/DKIM認証）
- ✅ ログ・分析機能が充実
- ✅ 独自ドメインから送信できる

### パターンB（Gmail）の利点
- ✅ 無料で始められる
- ✅ 既存のGmailアカウントを活用できる
- ✅ 設定が簡単（フィルタの場合）

### 推奨構成

**本番環境（推奨）**: パターンA（Resend）
- プロフェッショナルな印象
- 安定した配信
- スケーラブル

**開発・テスト環境**: パターンA（Resend無料枠）
- 月100通まで無料
- 本番と同じコードでテスト可能

**バックアップ**: パターンB（Gmail自動返信）
- Resendに障害が起きた場合の代替手段

---

## サポート

問題が発生した場合は、以下をご確認ください:

1. [Resend ドキュメント](https://resend.com/docs)
2. [Gmail ヘルプセンター](https://support.google.com/mail)
3. プロジェクトの GitHub Issues

---

**最終更新日**: 2025年10月16日
