# OAuth プロバイダ設定ガイド

**プロジェクト**: Qualia
**本番URL**: https://app.qualia-learning.org
**Vercel URL**: https://qualia-six.vercel.app (または最新のProduction URL)
**作成日**: 2025-10-17

---

## 📋 現在の設定状況

### ✅ 既に実装済み
- **Credentials認証** (メール/パスワード)
- **GitHub** OAuth
- **Google** OAuth

### 🔜 追加予定
- Apple (Sign in with Apple)
- Twitter / X (OAuth 2.0)
- LINE Login
- Discord OAuth

---

## 1️⃣ Vercel 環境変数設定（コピペ用テンプレート）

以下を **Vercel Dashboard → Settings → Environment Variables → Production** に追加してください。

```env
# ===== Auth.js 共通設定 =====
AUTH_URL=https://app.qualia-learning.org
AUTH_TRUST_HOST=true
NEXTAUTH_SECRET=（ランダム長文字列 - 下記コマンドで生成）

# ===== 既存プロバイダ（設定済み） =====
GITHUB_CLIENT_ID=（GitHubで発行）
GITHUB_CLIENT_SECRET=（GitHubで発行）

GOOGLE_CLIENT_ID=xxxxxxxx.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=xxxxxxxxxxxxxxxx

# ===== Apple (Sign in with Apple) =====
APPLE_CLIENT_ID=com.qualia-learning.web
APPLE_TEAM_ID=（Apple Developer Team ID）
APPLE_KEY_ID=（Sign In with Apple Key ID）
APPLE_PRIVATE_KEY=-----BEGIN PRIVATE KEY-----（一行化したPEM）-----END PRIVATE KEY-----

# ===== Twitter / X (OAuth 2.0) =====
TWITTER_CLIENT_ID=xxxxxxxx
TWITTER_CLIENT_SECRET=xxxxxxxx

# ===== LINE Login =====
LINE_CLIENT_ID=（チャネルID）
LINE_CLIENT_SECRET=（チャネルシークレット）

# ===== Discord =====
DISCORD_CLIENT_ID=xxxxxxxx
DISCORD_CLIENT_SECRET=xxxxxxxx
```

### 🔑 NEXTAUTH_SECRET の生成方法

以下のいずれかのコマンドで生成してください：

**macOS/Linux:**
```bash
openssl rand -base64 32
```

**Windows PowerShell:**
```powershell
[Convert]::ToBase64String((1..32 | % {Get-Random -Max 256}))
```

**Node.js:**
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

---

## 2️⃣ 各プロバイダのコールバックURL（登録必須）

**重要**: 以下の**両方**を各プロバイダのコンソールに登録してください。

### 本番環境用

```
https://app.qualia-learning.org/api/auth/callback/google
https://app.qualia-learning.org/api/auth/callback/github
https://app.qualia-learning.org/api/auth/callback/apple
https://app.qualia-learning.org/api/auth/callback/twitter
https://app.qualia-learning.org/api/auth/callback/line
https://app.qualia-learning.org/api/auth/callback/discord
```

### Vercelドメイン用（フォールバック）

`<VERCEL_DOMAIN>` を実際のProduction URLに置き換えてください。
例: `qualia-six.vercel.app`

```
https://<VERCEL_DOMAIN>/api/auth/callback/google
https://<VERCEL_DOMAIN>/api/auth/callback/github
https://<VERCEL_DOMAIN>/api/auth/callback/apple
https://<VERCEL_DOMAIN>/api/auth/callback/twitter
https://<VERCEL_DOMAIN>/api/auth/callback/line
https://<VERCEL_DOMAIN>/api/auth/callback/discord
```

### ローカル開発用（オプション）

```
http://localhost:3000/api/auth/callback/google
http://localhost:3000/api/auth/callback/github
http://localhost:3000/api/auth/callback/apple
http://localhost:3000/api/auth/callback/twitter
http://localhost:3000/api/auth/callback/line
http://localhost:3000/api/auth/callback/discord
```

---

## 3️⃣ プロバイダ別設定手順

### 🔷 Google OAuth

**コンソール**: https://console.cloud.google.com/

1. **プロジェクト作成** → 「認証情報」→「認証情報を作成」→「OAuth クライアントID」
2. **アプリケーションの種類**: ウェブアプリケーション
3. **承認済みのリダイレクトURI**:
   ```
   https://app.qualia-learning.org/api/auth/callback/google
   https://<VERCEL_DOMAIN>/api/auth/callback/google
   ```
4. **スコープ**: `openid`, `email`, `profile` (デフォルト)
5. 発行された **クライアントID** と **クライアントシークレット** をVercelに設定

#### ✅ 確認項目
- [ ] OAuth同意画面が設定済み（アプリ名、サポートメール等）
- [ ] スコープに `openid`, `email`, `profile` が含まれている
- [ ] リダイレクトURIが正確（末尾のスラッシュなし）

---

### 🐙 GitHub OAuth

**コンソール**: https://github.com/settings/developers

1. **New OAuth App** をクリック
2. **Application name**: Qualia
3. **Homepage URL**: `https://app.qualia-learning.org`
4. **Authorization callback URL**:
   ```
   https://app.qualia-learning.org/api/auth/callback/github
   ```
5. 発行された **Client ID** と **Client secrets** をVercelに設定

#### ✅ 確認項目
- [ ] Callback URLが正確
- [ ] Client Secretは表示後1回しか見られないので保存

---

### 🍎 Apple (Sign in with Apple)

**コンソール**: https://developer.apple.com/

#### Step 1: App ID の設定
1. **Certificates, Identifiers & Profiles** → **Identifiers** → **+** (新規)
2. **App IDs** を選択 → 種類: **App**
3. **Bundle ID**: `com.qualia-learning.app` (任意だが統一推奨)
4. **Capabilities** で「**Sign In with Apple**」を有効化

#### Step 2: Service ID の作成
1. **Identifiers** → **+** → **Services IDs** を選択
2. **Identifier**: `com.qualia-learning.web`
3. **Description**: Qualia Web Sign In
4. 作成後、そのService IDを選び「**Sign in with Apple**」を構成：
   - **Primary App ID**: 先ほど作成したApp IDを選択
   - **Web Domain**: `app.qualia-learning.org` (プロトコル不要)
   - **Return URLs**:
     ```
     https://app.qualia-learning.org/api/auth/callback/apple
     https://<VERCEL_DOMAIN>/api/auth/callback/apple
     ```

#### Step 3: Private Key の発行
1. **Keys** → **+** → 名前: `Qualia Sign in with Apple Key`
2. **Sign in with Apple** にチェック → **Configure** で先ほどのApp IDを選択
3. **Continue** → **Register** → `.p8` ファイルをダウンロード
4. ダウンロードしたファイルを開いて内容をコピー（`-----BEGIN PRIVATE KEY-----` から `-----END PRIVATE KEY-----` まで）
5. **一行化**: 改行を `\n` に置き換えるか、そのままVercelに貼る（Vercel UIは複数行対応）

#### 環境変数
```env
APPLE_CLIENT_ID=com.qualia-learning.web
APPLE_TEAM_ID=（10文字のTeam ID）
APPLE_KEY_ID=（Key IDは10文字、Keys画面に表示）
APPLE_PRIVATE_KEY=-----BEGIN PRIVATE KEY-----
MIGTAgEAMBMGByqGSM49AgEGCCqGSM49AwEHBHkwdwIBAQQg...（実際の内容）
-----END PRIVATE KEY-----
```

#### ✅ 確認項目
- [ ] Service IDが正しく構成されている
- [ ] Web Domainにプロトコル（https://）が**含まれていない**
- [ ] Return URLsに本番とVercelの両方が登録済み
- [ ] Private Keyが完全にコピーされている（BEGIN/ENDを含む）

---

### 🐦 Twitter / X (OAuth 2.0)

**コンソール**: https://developer.twitter.com/

#### Step 1: Project & App の作成
1. **Developer Portal** → **Projects & Apps** → **Create App**
2. App名: `Qualia`
3. 作成後、その App の **Settings** → **User authentication settings** → **Set up**

#### Step 2: OAuth 2.0 の設定
1. **OAuth 2.0** を有効化
2. **Type of App**: Web App, Automated App or Bot
3. **App info**:
   - **Callback URI / Redirect URL**:
     ```
     https://app.qualia-learning.org/api/auth/callback/twitter
     https://<VERCEL_DOMAIN>/api/auth/callback/twitter
     ```
   - **Website URL**: `https://app.qualia-learning.org`
4. **App permissions**:
   - 必須: `tweet.read`, `users.read`, `offline.access`
   - メールが必要な場合: X API Pro以上で `email` スコープ申請が必要（有料/審査あり）

#### 環境変数
```env
TWITTER_CLIENT_ID=（OAuth 2.0 Client ID）
TWITTER_CLIENT_SECRET=（OAuth 2.0 Client Secret）
```

#### ✅ 確認項目
- [ ] OAuth 2.0が有効（OAuth 1.0aではない）
- [ ] Callback URIが両方登録済み
- [ ] Client IDとSecretをメモ（再表示不可）
- [ ] メール取得が不要なら users.read で十分

---

### 💬 LINE Login

**コンソール**: https://developers.line.biz/

#### Step 1: チャネルの作成
1. **LINE Developers Console** → **プロバイダー** → **新規チャネル作成**
2. **チャネルの種類**: LINE Login
3. **チャネル名**: Qualia
4. **チャネル説明**: Qualia学習アプリのログイン
5. **アプリタイプ**: ウェブアプリ

#### Step 2: Callback URL の設定
1. 作成したチャネルの **チャネル基本設定** → **Callback URL**:
   ```
   https://app.qualia-learning.org/api/auth/callback/line
   https://<VERCEL_DOMAIN>/api/auth/callback/line
   ```
2. **OpenID Connect**: 有効化（`openid` スコープで基本情報取得）
3. **スコープ**:
   - 必須: `openid`, `profile`
   - メールが必要な場合: `email` (審査申請が必要)

#### 環境変数
```env
LINE_CLIENT_ID=（チャネルID）
LINE_CLIENT_SECRET=（チャネルシークレット）
```

#### ✅ 確認項目
- [ ] チャネルタイプが「LINE Login」
- [ ] Callback URLが両方登録済み
- [ ] OpenID Connectが有効
- [ ] メール取得が不要なら `profile` のみでOK

---

### 🎮 Discord OAuth

**コンソール**: https://discord.com/developers/applications

#### Step 1: Application の作成
1. **New Application** → 名前: `Qualia`
2. **General Information** → **Client ID** をメモ

#### Step 2: OAuth2 の設定
1. **OAuth2** → **General**
2. **Redirects** に以下を追加:
   ```
   https://app.qualia-learning.org/api/auth/callback/discord
   https://<VERCEL_DOMAIN>/api/auth/callback/discord
   ```
3. **Client Secret** を生成してメモ（再表示不可）

#### Step 3: スコープ
- **Default Authorization Link** のスコープ: `identify` `email`
- Auth.jsが自動で適切なスコープをリクエストします

#### 環境変数
```env
DISCORD_CLIENT_ID=（Application ID）
DISCORD_CLIENT_SECRET=（Client Secret）
```

#### ✅ 確認項目
- [ ] Redirectsに両方のURLが登録済み
- [ ] Client Secretがコピー済み
- [ ] スコープに `email` が含まれている

---

## 4️⃣ 実装チェックリスト

### コード側の実装

- [x] `src/auth.ts` に GitHub, Google プロバイダ設定済み
- [ ] `src/auth.ts` に Apple, Twitter, LINE, Discord を追加
- [x] `src/app/api/auth/[...nextauth]/route.ts` でGET/POSTハンドラをエクスポート
- [ ] `src/app/signin/page.tsx` に全プロバイダのボタンを追加
- [ ] 各プロバイダのロゴ/アイコンを追加（オプション）

### Vercel環境変数

- [ ] `AUTH_URL` = `https://app.qualia-learning.org`
- [ ] `AUTH_TRUST_HOST` = `true`
- [ ] `NEXTAUTH_SECRET` = ランダム文字列（32文字以上）
- [ ] `GITHUB_CLIENT_ID` + `GITHUB_CLIENT_SECRET`
- [ ] `GOOGLE_CLIENT_ID` + `GOOGLE_CLIENT_SECRET`
- [ ] `APPLE_CLIENT_ID` + `APPLE_TEAM_ID` + `APPLE_KEY_ID` + `APPLE_PRIVATE_KEY`
- [ ] `TWITTER_CLIENT_ID` + `TWITTER_CLIENT_SECRET`
- [ ] `LINE_CLIENT_ID` + `LINE_CLIENT_SECRET`
- [ ] `DISCORD_CLIENT_ID` + `DISCORD_CLIENT_SECRET`

### 各プロバイダコンソール

- [ ] Google: リダイレクトURI 2本登録
- [ ] GitHub: Callback URL 1本登録（本番のみでOK）
- [ ] Apple: Service ID構成 + Return URLs 2本
- [ ] Twitter: Callback URI 2本登録
- [ ] LINE: Callback URL 2本登録
- [ ] Discord: Redirects 2本登録

---

## 5️⃣ 動作確認手順

### 準備
1. Vercelで環境変数をすべて設定
2. 各プロバイダのコンソールでCallback URL登録完了
3. 最新コードをデプロイ

### テスト
1. https://app.qualia-learning.org/signin にアクセス
2. 各プロバイダの「～で続行」ボタンをクリック
3. 各プロバイダの認証画面に遷移することを確認
4. 認証完了後、`/dashboard` にリダイレクトされることを確認

### トラブルシューティング
- **404エラー**: `/login`, `/register` へのリンクが残っていないか確認 → すべて `/signin` に統一
- **Redirect URI mismatch**: プロバイダコンソールのCallback URLとコード側のURLが完全一致しているか確認（末尾のスラッシュ有無に注意）
- **Safari/シークレートモードで失敗**: 3rd-party Cookie制限の影響 → まずChromeの通常モードでテスト
- **Apple認証失敗**: Private Keyが正しくコピーされているか、一行化されているか確認
- **Vercel Runtime Logs**: Deployment → Runtime Logs でエラー詳細を確認

---

## 6️⃣ セキュリティ注意事項

### ⚠️ 秘密情報の管理
- **Client Secret, Private Key は絶対にGitにコミットしない**
- Vercelの環境変数は暗号化されて保存されます
- ローカル開発用の `.env.local` は `.gitignore` に含める

### 🔒 本番環境のみの設定
- 本番のCallback URLには `https://` を使用（`http://` は不可）
- ローカル開発は `http://localhost:3000` でOK
- Preview環境でもテストしたい場合は、各プロバイダに Preview URL のCallback URLも追加

### 🛡️ スコープの最小化
- 必要最小限のスコープのみ要求する
- メールアドレスが不要ならスコープから除外
- ユーザーのプライバシーを尊重

---

## 7️⃣ 参考リンク

### 公式ドキュメント
- **Auth.js (NextAuth v5)**: https://authjs.dev/
- **Google OAuth 2.0**: https://developers.google.com/identity/protocols/oauth2
- **GitHub OAuth**: https://docs.github.com/en/apps/oauth-apps/building-oauth-apps/authorizing-oauth-apps
- **Apple Sign in**: https://developer.apple.com/sign-in-with-apple/
- **Twitter OAuth 2.0**: https://developer.twitter.com/en/docs/authentication/oauth-2-0
- **LINE Login**: https://developers.line.biz/ja/docs/line-login/
- **Discord OAuth2**: https://discord.com/developers/docs/topics/oauth2

### トラブルシューティング
- **Auth.js Debugging**: https://authjs.dev/guides/debugging
- **Vercel Logs**: Dashboard → Deployments → Runtime Logs

---

**最終更新**: 2025-10-17
**ステータス**: ✅ GitHub/Google設定済み | 🔜 Apple/Twitter/LINE/Discord追加予定
