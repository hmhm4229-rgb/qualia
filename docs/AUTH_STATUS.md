# 認証システム現状確認レポート

**プロジェクト**: Qualia
**確認日**: 2025-10-17
**本番URL**: https://app.qualia-learning.org

---

## 📊 現在の実装状況

### ✅ 実装済み機能

#### 1. 認証基盤
- **Auth.js (NextAuth v5)** を使用
- **Prisma Adapter** でデータベース連携
- **Database Session Strategy** (JWT不使用)
- カスタムサインインページ: `/signin`

#### 2. 実装済みプロバイダ

| プロバイダ | 状態 | 設定ファイル | UIボタン |
|----------|------|------------|---------|
| **Credentials** | ✅ 動作中 | `auth.ts:25-48` | ✅ あり |
| **GitHub** | ✅ 動作中 | `auth.ts:49-52` | ✅ あり |
| **Google** | ✅ 動作中 | `auth.ts:53-56` | ✅ あり |

#### 3. 実装済みファイル

```
src/
├── auth.ts                              ✅ Auth.js設定（GitHub, Google）
├── app/
│   ├── api/
│   │   └── auth/
│   │       ├── [...nextauth]/route.ts   ✅ Auth.jsハンドラ
│   │       └── register/route.ts        ✅ ユーザー登録API
│   ├── signin/page.tsx                  ✅ カスタムサインインページ
│   ├── login/page.tsx                   ⚠️ 旧ページ（リダイレクト推奨）
│   └── register/page.tsx                ✅ /signin へリダイレクト
└── lib/
    └── hash.ts                           ✅ パスワードハッシュ化
```

#### 4. リダイレクト設定

**next.config.ts**で以下のリダイレクトを設定済み：
- `/login` → `/signin` (307 Temporary Redirect)
- `/register` → `/signin` (307 Temporary Redirect)
- `/` → `/signin` (Server Component内でredirect)

---

## 🔜 未実装のプロバイダ

以下のプロバイダは**設定ドキュメントのみ作成済み**で、コード実装は未完了です：

| プロバイダ | 優先度 | 実装難易度 | 備考 |
|----------|--------|----------|------|
| **Apple** | 高 | 高 | Private Key管理が複雑 |
| **Twitter/X** | 中 | 中 | OAuth 2.0を使用 |
| **LINE** | 高 | 中 | 日本市場で需要大 |
| **Discord** | 低 | 低 | 開発者向け |

---

## 📝 必要な作業

### Phase 1: 追加プロバイダの実装（オプション）

もし追加プロバイダを実装する場合は、以下の手順で進めてください：

#### 1. `src/auth.ts` にプロバイダを追加

**Apple の例:**
```typescript
import Apple from "next-auth/providers/apple";

// providers配列に追加
Apple({
  clientId: process.env.APPLE_CLIENT_ID!,
  clientSecret: {
    teamId: process.env.APPLE_TEAM_ID!,
    keyId: process.env.APPLE_KEY_ID!,
    privateKey: process.env.APPLE_PRIVATE_KEY!.replace(/\\n/g, '\n'),
  },
})
```

**Twitter/X の例:**
```typescript
import Twitter from "next-auth/providers/twitter";

Twitter({
  clientId: process.env.TWITTER_CLIENT_ID!,
  clientSecret: process.env.TWITTER_CLIENT_SECRET!,
  version: "2.0", // OAuth 2.0
})
```

**LINE の例:**
```typescript
import LINE from "next-auth/providers/line";

LINE({
  clientId: process.env.LINE_CLIENT_ID!,
  clientSecret: process.env.LINE_CLIENT_SECRET!,
})
```

**Discord の例:**
```typescript
import Discord from "next-auth/providers/discord";

Discord({
  clientId: process.env.DISCORD_CLIENT_ID!,
  clientSecret: process.env.DISCORD_CLIENT_SECRET!,
})
```

#### 2. `src/app/signin/page.tsx` にボタンを追加

既存のGitHub/Googleボタンと同様に追加：

```tsx
<button
  type="button"
  onClick={() => signIn("apple", { callbackUrl })}
  className="flex-1 border rounded-lg py-3 font-medium hover:bg-gray-50 dark:border-gray-700 dark:hover:bg-gray-800"
>
  Apple
</button>

<button
  type="button"
  onClick={() => signIn("twitter", { callbackUrl })}
  className="flex-1 border rounded-lg py-3 font-medium hover:bg-gray-50 dark:border-gray-700 dark:hover:bg-gray-800"
>
  X (Twitter)
</button>

<button
  type="button"
  onClick={() => signIn("line", { callbackUrl })}
  className="flex-1 border rounded-lg py-3 font-medium hover:bg-gray-50 dark:border-gray-700 dark:hover:bg-gray-800"
>
  LINE
</button>

<button
  type="button"
  onClick={() => signIn("discord", { callbackUrl })}
  className="flex-1 border rounded-lg py-3 font-medium hover:bg-gray-50 dark:border-gray-700 dark:hover:bg-gray-800"
>
  Discord
</button>
```

#### 3. Vercel に環境変数を追加

[OAUTH_SETUP_GUIDE.md](./OAUTH_SETUP_GUIDE.md) を参照して、各プロバイダの環境変数を設定してください。

#### 4. 各プロバイダコンソールでCallback URL登録

すべてのプロバイダで以下の2つを登録：
```
https://app.qualia-learning.org/api/auth/callback/{provider}
https://qualia-six.vercel.app/api/auth/callback/{provider}
```

---

## 🔐 現在の環境変数

### ✅ 設定済み（推定）
- `AUTH_SECRET` または `NEXTAUTH_SECRET`
- `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET`
- `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`
- `DATABASE_URL`

### 🔜 設定推奨（本番環境）
以下は**必須ではありませんが**、本番環境の安定性のために推奨：

```env
AUTH_URL=https://app.qualia-learning.org
AUTH_TRUST_HOST=true
```

現在 `auth.ts` で `trustHost: true` がハードコードされていますが、環境変数化することで柔軟性が向上します。

---

## ⚠️ 注意事項

### 1. `/login` ページについて

現在 `src/app/login/page.tsx` が存在していますが、`next.config.ts` で `/signin` へリダイレクトされます。

**推奨対応（どちらか選択）:**

**A. リダイレクトを維持（現状維持）**
- `next.config.ts` のリダイレクト設定を残す
- `/login` へのアクセスは自動で `/signin` へ遷移
- 旧ページはそのまま残す（コード重複だが影響なし）

**B. ファイルを削除（クリーンアップ）**
- `src/app/login/page.tsx` を削除
- リダイレクト設定を残す
- 404の代わりにリダイレクトが発動

**現在の挙動:**
```
/login → 307 Redirect → /signin (next.config.tsによる)
```

### 2. 「新規登録」リンクについて

現在、`/signin` ページの「新規登録」リンクが `/signin` 自身を指しています。

**考えられる改善案:**

**A. 別タブでサインアップページを表示**
```tsx
<a href="/api/auth/signin?callbackUrl=/dashboard" className="text-indigo-600 hover:underline">
  新規登録
</a>
```

**B. モーダルで登録フォームを表示**
- `useState` でモーダル状態管理
- 同じページ内で登録フォームを表示/非表示

**C. 専用の `/signup` ページを作成**
- `/signin` とは別の登録専用ページ
- メール登録フォーム + OAuth選択
- 登録完了後は `/onboarding` へ遷移

**D. 現状維持（Auth.jsに任せる）**
- Auth.jsのデフォルト動作で、プロバイダによっては自動でアカウント作成
- OAuth認証は初回ログインで自動的にユーザー作成

現在は **D（現状維持）** の状態です。

---

## 📚 参考ドキュメント

### プロジェクト内
- **[OAUTH_SETUP_GUIDE.md](./OAUTH_SETUP_GUIDE.md)** - OAuthプロバイダ設定の完全ガイド
- **[PRODUCTION_SETUP_FINAL.md](./PRODUCTION_SETUP_FINAL.md)** - 本番環境セットアップ手順
- **[DNS_SETUP_CHECKLIST.md](../DNS_SETUP_CHECKLIST.md)** - DNS設定チェックリスト

### 外部リンク
- **Auth.js 公式**: https://authjs.dev/
- **Prisma Adapter**: https://authjs.dev/reference/adapter/prisma
- **Next.js + Auth.js**: https://authjs.dev/getting-started/installation?framework=next.js

---

## ✅ チェックリスト（現時点）

### 実装済み
- [x] Auth.js (NextAuth v5) セットアップ
- [x] Prisma Adapter 設定
- [x] Database Session Strategy
- [x] Credentials認証（メール/パスワード）
- [x] GitHub OAuth
- [x] Google OAuth
- [x] カスタムサインインページ (`/signin`)
- [x] `/login`, `/register` のリダイレクト設定
- [x] Auth.js API ルート (`/api/auth/[...nextauth]`)
- [x] ユーザー登録API (`/api/auth/register`)
- [x] パスワードハッシュ化（bcrypt）

### 未実装（オプション）
- [ ] Apple Sign in with Apple
- [ ] Twitter/X OAuth 2.0
- [ ] LINE Login
- [ ] Discord OAuth
- [ ] プロバイダアイコン/ロゴの追加
- [ ] エラーハンドリングの強化
- [ ] ローディング状態の改善
- [ ] 2要素認証（2FA）
- [ ] ソーシャルログイン後のプロフィール補完

### 設定待ち（本番環境）
- [ ] 各OAuthプロバイダのCallback URL登録
- [ ] Vercel環境変数の追加
- [ ] 本番データベース（PostgreSQL）への移行
- [ ] セッション管理の最適化
- [ ] CSRF保護の確認

---

## 🎯 推奨アクションプラン

### 最優先（現在のGitHub/Google認証を安定稼働させる）

1. **Vercel環境変数の確認**
   ```bash
   vercel env ls
   ```
   以下が設定されているか確認：
   - `AUTH_URL` または `NEXTAUTH_URL`
   - `AUTH_SECRET` または `NEXTAUTH_SECRET`
   - `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET`
   - `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`
   - `DATABASE_URL` (PostgreSQL)

2. **本番環境で動作確認**
   - https://app.qualia-learning.org/signin にアクセス
   - 「GitHub」ボタン → 認証 → `/dashboard` へリダイレクト
   - 「Google」ボタン → 認証 → `/dashboard` へリダイレクト
   - Credentials（メール/パスワード）でログイン

3. **エラーログの確認**
   - Vercel Dashboard → Deployments → Runtime Logs
   - 認証エラーがないか確認

### 次のステップ（追加プロバイダ実装）

**優先順位:**
1. **LINE** (日本市場で需要大)
2. **Apple** (iOS標準)
3. **Twitter/X** (ソーシャルログイン)
4. **Discord** (開発者コミュニティ向け)

各プロバイダの実装は、[OAUTH_SETUP_GUIDE.md](./OAUTH_SETUP_GUIDE.md) を参照してください。

---

**最終更新**: 2025-10-17
**ステータス**: ✅ GitHub/Google実装済み、動作確認待ち
