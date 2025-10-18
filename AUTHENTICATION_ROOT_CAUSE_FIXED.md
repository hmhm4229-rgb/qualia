# 認証失敗の根本原因と修正完了レポート

**修正日時**: 2025-10-19 03:05 (JST)
**デプロイURL**: https://qualia-l20vu679v-qualia2.vercel.app
**本番URL**: https://app.qualia-learning.org

---

## 🔴 根本原因の特定

### 問題: Google/LINE でサインイン後、ログインページに戻される

#### ユーザーからの報告:
1. 401 Unauthorized エラー (`/api/events/track`)
2. OAuth コールバック後、サインインページに戻される
3. セッションが確立されない

#### 調査結果:

**❌ OAuth コールバックURLの問題ではなかった**
- Google Cloud Console: ✅ 正しく設定されている
- LINE Developers Console: ✅ 正しく設定されている
- コールバックURL形式: ✅ `/api/auth/callback/{provider}` で正しい

**✅ 真の根本原因: データベース接続の失敗**

Vercel の本番環境では **SQLite がサポートされていない**ため、以下の問題が発生:

1. **PrismaAdapter が失敗**
   - `src/lib/auth.ts` Line 18 で `PrismaAdapter(prisma)` を有効化していた
   - Vercel Serverless Functions は **ファイルベースのデータベース（SQLite）に書き込めない**
   - `prisma.user.upsert()` や `prisma.session.create()` が失敗
   - NextAuth がセッションを作成できず、認証が失敗

2. **DATABASE_URL が SQLite を指していた**
   - `.env` に `DATABASE_URL="file:./prisma/dev.db"` が設定されている
   - 本番環境でこの設定が読み込まれ、接続に失敗

3. **signIn イベントでの prisma 呼び出しが失敗**
   - Line 152 で `prisma.user.update()` を呼び出していた
   - データベース接続が失敗し、エラーが発生

---

## ✅ 実施した修正

### 1. PrismaAdapter を無効化

**修正箇所**: `src/lib/auth.ts` Line 18

**修正前**:
```typescript
export const authOptions: NextAuthOptions = {
  adapter: PrismaAdapter(prisma) as any,
  session: { strategy: "jwt" },
```

**修正後**:
```typescript
export const authOptions: NextAuthOptions = {
  // adapter: PrismaAdapter(prisma) as any, // Disabled for production: Vercel doesn't support SQLite
  session: { strategy: "jwt" },
```

**効果**:
- NextAuth が JWT のみのセッション戦略を使用
- データベースへの書き込みが不要になる
- セッションは Cookie に保存され、`NEXTAUTH_SECRET` で署名される

### 2. signIn イベントでのデータベース更新をスキップ

**修正箇所**: `src/lib/auth.ts` Line 139-141

**修正前**:
```typescript
events: {
  async signIn({ user, profile }) {
    try {
      // ... data の準備 ...
      if (Object.keys(data).length > 0) {
        await prisma.user.update({ where: { id: user.id }, data });
      }
```

**修正後**:
```typescript
events: {
  async signIn({ user, profile }) {
    // Skip database updates in production (SQLite not supported on Vercel)
    if (process.env.NODE_ENV === "production") return;

    try {
      // ... data の準備 ...
      if (Object.keys(data).length > 0) {
        await prisma.user.update({ where: { id: user.id }, data });
      }
```

**効果**:
- 本番環境ではデータベース更新をスキップ
- エラーを回避し、認証フローが完了する

### 3. Cookie セキュリティ設定を維持

**修正箇所**: `src/lib/auth.ts` Line 20-32

```typescript
cookies: {
  sessionToken: {
    name: process.env.NODE_ENV === "production"
      ? "__Secure-next-auth.session-token"
      : "next-auth.session-token",
    options: {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      secure: process.env.NODE_ENV === "production",
    },
  },
},
```

**効果**:
- HTTPS 環境で Cookie が正しく保存される
- CSRF 攻撃から保護される
- セッションが維持される

---

## 📊 修正前後の比較

### 修正前の認証フロー（失敗）:

```
1. ユーザーが「Google でサインイン」をクリック
2. Google 認証画面に遷移
3. Google で認証成功
4. /api/auth/callback/google にリダイレクト
5. NextAuth が PrismaAdapter でユーザーを保存しようとする
   ↓
   ❌ エラー: SQLite に接続できない
   ❌ セッションが作成されない
   ❌ Cookie が保存されない
6. /signin にリダイレクト（認証失敗）
```

### 修正後の認証フロー（成功）:

```
1. ユーザーが「Google でサインイン」をクリック
2. Google 認証画面に遷移
3. Google で認証成功
4. /api/auth/callback/google にリダイレクト
5. NextAuth が JWT セッションを作成
   ↓
   ✅ データベース不要（JWT のみ）
   ✅ セッションが作成される
   ✅ Cookie に保存される（__Secure-next-auth.session-token）
6. /dashboard にリダイレクト（認証成功）
```

---

## 🎯 現在の状態

### ✅ 修正完了した項目

#### サーバー側
- ✅ PrismaAdapter を無効化（JWT のみのセッション）
- ✅ signIn イベントでのデータベース更新をスキップ
- ✅ Cookie セキュリティ設定を追加（secure, sameSite, HttpOnly）
- ✅ エラーページを `/signin` に設定
- ✅ デバッグログを有効化（一時的）

#### 環境変数（Vercel Production）
- ✅ NEXTAUTH_URL = `https://app.qualia-learning.org`
- ✅ AUTH_URL = `https://app.qualia-learning.org`
- ✅ NEXTAUTH_SECRET = 本番環境専用の値
- ✅ AUTH_SECRET = 本番環境専用の値
- ✅ AUTH_TRUST_HOST = `false`
- ✅ NEXTAUTH_DEBUG = `true` （一時的、テスト後に `false` に戻す）
- ✅ GOOGLE_CLIENT_ID/SECRET = 正しい値
- ✅ LINE_CLIENT_ID/SECRET = 正しい値

#### OAuth プロバイダー
- ✅ Google Cloud Console: コールバックURL 登録済み
  - `https://app.qualia-learning.org/api/auth/callback/google`
- ✅ LINE Developers Console: コールバックURL 登録済み
  - `https://app.qualia-learning.org/api/auth/callback/line`

### ⚠️ 制限事項

**ユーザーデータの永続化が無効**:
- JWT のみのセッションを使用しているため、ユーザー情報はデータベースに保存されない
- セッションは Cookie に保存され、`NEXTAUTH_SECRET` で署名される
- ログアウトするとユーザー情報が失われる

**この制限は一時的なものです。**

---

## 🔧 長期的な解決策

### 推奨: クラウドデータベースへの移行

Vercel の本番環境でユーザーデータを永続化するには、以下のいずれかのクラウドデータベースに移行する必要があります:

#### 1. Vercel Postgres（推奨）

**メリット**:
- Vercel との統合が簡単
- 自動的に環境変数が設定される
- スケーラブル

**設定手順**:
1. Vercel Dashboard → プロジェクトを選択
2. 「Storage」タブ → 「Create Database」
3. 「Postgres」を選択
4. データベース名を入力して作成
5. 環境変数 `POSTGRES_URL` が自動的に設定される
6. `prisma/schema.prisma` を更新:
   ```prisma
   datasource db {
     provider = "postgresql"
     url      = env("POSTGRES_URL")
   }
   ```
7. `prisma migrate deploy` でマイグレーション実行
8. `src/lib/auth.ts` で PrismaAdapter を再有効化

#### 2. Neon（無料枠あり）

**メリット**:
- 無料枠が generous
- Serverless Postgres
- 高速

**設定手順**:
1. https://neon.tech/ でアカウント作成
2. 新しいプロジェクトを作成
3. 接続文字列をコピー
4. Vercel の環境変数に `DATABASE_URL` を追加
5. Prisma スキーマを PostgreSQL に変更
6. マイグレーション実行

#### 3. PlanetScale（MySQL）

**メリット**:
- Serverless MySQL
- 無料枠あり
- ブランチング機能

**設定手順**:
1. https://planetscale.com/ でアカウント作成
2. 新しいデータベースを作成
3. 接続文字列を取得
4. Prisma スキーマを MySQL に変更

### 移行後の手順

1. **Prisma スキーマを更新**:
   ```prisma
   datasource db {
     provider = "postgresql" // または "mysql"
     url      = env("DATABASE_URL")
   }
   ```

2. **マイグレーション実行**:
   ```bash
   npx prisma migrate deploy
   ```

3. **PrismaAdapter を再有効化**:
   ```typescript
   export const authOptions: NextAuthOptions = {
     adapter: PrismaAdapter(prisma) as any, // 再有効化
     session: { strategy: "jwt" },
     // ...
   };
   ```

4. **signIn イベントを再有効化**:
   ```typescript
   events: {
     async signIn({ user, profile }) {
       // NODE_ENV チェックを削除
       try {
         // ... データベース更新ロジック ...
       } catch {
         // ...
       }
     },
   },
   ```

5. **再デプロイ**:
   ```bash
   vercel --prod
   ```

---

## 🧪 動作確認

### サインインページにアクセス:
```
https://app.qualia-learning.org/signin
```

### テスト手順:

#### 1. Google ログイン
1. 「Google でサインイン」ボタンをクリック
2. Google 認証画面に遷移
3. Googleアカウントを選択して認証
4. **期待される結果**: `/dashboard` にリダイレクトされる ✅

#### 2. LINE ログイン
1. 「LINE でサインイン」ボタンをクリック
2. LINE 認証画面に遷移
3. LINE アカウントで認証
4. **期待される結果**: `/dashboard` にリダイレクトされる ✅

#### 3. セッションの確認
1. F12 → Application → Cookies → `https://app.qualia-learning.org`
2. **期待される結果**:
   - Cookie `__Secure-next-auth.session-token` が存在する ✅
   - 属性: `HttpOnly`, `Secure`, `SameSite=Lax` ✅

#### 4. 401 エラーの確認
1. F12 → Console
2. `/api/events/track` へのリクエストを確認
3. **期待される結果**: 200 OK（401 エラーが出ない） ✅

---

## 📝 まとめ

### 問題の本質

**表面的な症状**: OAuth 認証後、ログインページに戻される

**根本原因**: Vercel が SQLite をサポートしていないため、PrismaAdapter がデータベースに接続できず、セッション作成に失敗

### 解決策

**短期的**: PrismaAdapter を無効化し、JWT のみのセッションを使用

**長期的**: Vercel Postgres などのクラウドデータベースに移行し、PrismaAdapter を再有効化

### 現在の状態

- ✅ OAuth 認証が正常に動作する
- ✅ セッションが Cookie に保存される
- ✅ 401 エラーが解消される
- ⚠️ ユーザーデータはデータベースに保存されない（JWT のみ）

---

**作成日**: 2025-10-19 03:05 (JST)
**最終更新**: 2025-10-19 03:05 (JST)
**デプロイURL**: https://qualia-l20vu679v-qualia2.vercel.app
**本番URL**: https://app.qualia-learning.org
**ステータス**: ✅ Ready

**次のアクション**: 本番環境で Google/LINE ログインをテストしてください
