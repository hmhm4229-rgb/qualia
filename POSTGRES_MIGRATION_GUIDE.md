# Vercel Postgres への移行ガイド

**作成日**: 2025-10-19 03:20 (JST)
**目的**: SQLite から Vercel Postgres に移行し、PrismaAdapter を再有効化

---

## 📋 概要

### なぜ移行が必要か

**現在の問題**:
- Vercel の Serverless Functions は SQLite（ファイルベースDB）をサポートしていない
- PrismaAdapter が無効化されており、ユーザーデータが永続化されない
- JWT のみのセッションで動作しているため、ログアウトするとデータが失われる

**移行後のメリット**:
- ✅ ユーザーデータがデータベースに永続化される
- ✅ PrismaAdapter が有効化され、安定したセッション管理が可能
- ✅ NextAuth の全機能が使用可能（セッション、アカウント連携など）
- ✅ スケーラブルな本番環境

---

## 🚀 移行手順

### ステップ 1: Vercel Dashboard でデータベースを作成

#### 1-1. Vercel Dashboard にアクセス
```
https://vercel.com/dashboard
```

#### 1-2. プロジェクトを選択
- プロジェクト一覧から `qualia` を選択

#### 1-3. Storage タブに移動
- 上部メニューから「Storage」をクリック

#### 1-4. データベースを作成
1. 「Create Database」ボタンをクリック
2. 「Postgres」を選択
3. データベース名を入力（例: `qualia-production`）
4. リージョンを選択（推奨: `Washington, D.C., USA (iad1)` - 既存のデプロイと同じリージョン）
5. 「Create」をクリック

#### 1-5. 接続文字列をコピー
データベース作成後、以下の環境変数が自動的に追加されます:
- `POSTGRES_URL`
- `POSTGRES_PRISMA_URL`
- `POSTGRES_URL_NON_POOLING`

**コピーする値**: `POSTGRES_PRISMA_URL`

---

### ステップ 2: ローカル環境に環境変数を追加

#### 2-1. .env ファイルを編集

`.env` ファイルを開き、以下を追加:

```bash
# Vercel Postgres (本番環境用)
POSTGRES_PRISMA_URL="postgres://default:xxxxx@xxx-xxx-xxx.us-east-1.postgres.vercel-storage.com:5432/verceldb?sslmode=require&pgbouncer=true"
POSTGRES_URL_NON_POOLING="postgres://default:xxxxx@xxx-xxx-xxx.us-east-1.postgres.vercel-storage.com:5432/verceldb?sslmode=require"

# 開発環境では引き続き SQLite を使用
DATABASE_URL="file:./prisma/dev.db"
```

**注意**:
- `POSTGRES_PRISMA_URL` と `POSTGRES_URL_NON_POOLING` の値は、Vercel Dashboard からコピーした実際の値に置き換えてください
- 開発環境では `DATABASE_URL` が優先されるため、SQLite が使用されます

#### 2-2. .env.local を更新（オプション）

開発環境でも Postgres を使用したい場合:

```bash
# .env.local
$1=<REDACTED>require"
```

---

### ステップ 3: prisma/schema.prisma を更新

#### 3-1. データソースを PostgreSQL に変更

`prisma/schema.prisma` の 5-8 行目を以下のように変更:

**修正前**:
```prisma
datasource db {
  provider = "sqlite"
  url      = env("DATABASE_URL")
}
```

**修正後**:
```prisma
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}
```

#### 3-2. コピー＆ペースト用の完全な schema.prisma

<details>
<summary>クリックして展開</summary>

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

model Qualification {
  id     String  @id @default(cuid())
  code   String  @unique
  name   String

  subjects  Subject[]
  questions Question[]
}

model Subject {
  id               String  @id @default(cuid())
  qualificationId  String
  key              String
  name             String
  weight           Int      @default(1)

  qualification Qualification @relation(fields: [qualificationId], references: [id])
  questions     Question[]

  @@unique([qualificationId, key])
}

model Question {
  id               String  @id @default(cuid())
  qualificationId  String
  subjectId        String
  slug             String   @unique
  stem             String
  explanation      String?
  difficulty       Int      @default(1)
  status           String   @default("pending")
  createdAt        DateTime @default(now())
  updatedAt        DateTime @updatedAt
  tags             String   @default("")
  checksum         String?
  duplicateOfId    String?
  createdBy        String?
  dataset          String?
  qualificationCode String  @default("otsu4")
  examKey          String?
  lang             String   @default("ja")
  isActive         Boolean  @default(true)
  examSlug         String   @default("otsu4")
  subjectCode      String?

  qualification Qualification @relation(fields: [qualificationId], references: [id])
  subject       Subject       @relation(fields: [subjectId], references: [id])
  choices       Choice[]
  drillAnswers  DrillAnswer[]
  srsStates          SrsState[]
  explanationDrafts  ExplanationDraft[]
  duplicateOf       Question?     @relation("QuestionDuplicate", fields: [duplicateOfId], references: [id], onDelete: NoAction, onUpdate: NoAction)
  duplicates        Question[]    @relation("QuestionDuplicate")

  @@index([subjectId])
  @@index([status, updatedAt])
  @@index([checksum])
  @@index([qualificationCode, subjectId])
  @@index([examKey, lang, isActive])
  @@index([examSlug, subjectCode])
}

model Choice {
  id         String   @id @default(cuid())
  questionId String
  label      String
  text       String
  isCorrect  Boolean  @default(false)

  question Question @relation(fields: [questionId], references: [id])

  @@unique([questionId, label])
}

model Attempt {
  id                String   @id @default(cuid())
  kind              String
  qualificationCode String
  perSubject        String?
  scoreOverall      Int?
  startedAt         DateTime
  endedAt           DateTime
  userId            String?
  user              User?     @relation(fields: [userId], references: [id])

  @@index([startedAt])
}

model User {
  id                     String    @id @default(cuid())
  email                  String?   @unique
  emailVerified          DateTime?
  name                   String?
  image                  String?
  passwordHash           String?
  role                   String    @default("user")
  createdAt              DateTime  @default(now())
  updatedAt              DateTime  @updatedAt
  notificationLastSeenAt DateTime? @map("notification_last_seen_at")

  accounts               Account[]
  sessions               Session[]
  attempts               Attempt[]
  drillSessions          DrillSession[]
  drillAnswers           DrillAnswer[]
  stat                   UserStat?
  subscription           Subscription?
  notifications          Notification[]
  notificationPreference NotificationPreference?
  pref                   UserPref?
  mockSessions           MockSession[]
  mockAnswers            MockAnswer[]
  srsStates              SrsState[]
  drillPresets           DrillPreset[]
  eventLogs              EventLog[]
  missionProgress        MissionProgress[]
  supportTickets         SupportTicket[]
}

model Account {
  id                String  @id @default(cuid())
  userId            String
  type              String
  provider          String
  providerAccountId String
  refresh_token     String?
  access_token      String?
  expires_at        Int?
  token_type        String?
  scope             String?
  id_token          String?
  session_state     String?

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@unique([provider, providerAccountId])
}

model Session {
  id           String   @id @default(cuid())
  sessionToken String   @unique
  userId       String
  expires      DateTime

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)
}

model VerificationToken {
  identifier String
  token      String   @unique
  expires    DateTime

  @@unique([identifier, token])
}

model UserStat {
  id         String   @id @default(cuid())
  userId     String   @unique
  loopCount  Int      @default(0)
  lastLoopAt DateTime?

  user User @relation(fields: [userId], references: [id])
}

model DrillSession {
  id             String        @id @default(cuid())
  qualificationCode String     @default("otsu4")
  subject        String
  startedAt      DateTime      @default(now())
  endedAt        DateTime?
  totalQuestions Int           @default(0)
  correctCount   Int           @default(0)
  userId         String?
  user           User?         @relation(fields: [userId], references: [id])
  answers        DrillAnswer[]

  @@index([startedAt])
}

model DrillAnswer {
  id          String       @id @default(cuid())
  sessionId   String
  questionId  String
  choiceId    String
  isCorrect   Boolean
  latencyMs   Int          @default(0)
  createdAt   DateTime     @default(now())
  userId      String?
  user        User?        @relation(fields: [userId], references: [id])

  session  DrillSession @relation(fields: [sessionId], references: [id], onDelete: Cascade)
  question Question     @relation(fields: [questionId], references: [id])

  @@index([sessionId])
  @@index([createdAt])
}

model Subscription {
  id                   String   @id @default(cuid())
  userId               String   @unique
  planCode             String   @default("free")
  stripeCustomerId     String?
  stripeSubscriptionId String?
  status               String   @default("inactive")
  currentPeriodEnd     DateTime?
  createdAt            DateTime @default(now())
  updatedAt            DateTime @updatedAt

  user User @relation(fields: [userId], references: [id])

  @@index([userId, status])
}

model UserPref {
  id                    String   @id @default(cuid())
  userId                String   @unique
  examDate              DateTime?
  targetQuestionsPerDay Int      @default(20)
  targetMinutesPerDay   Int      @default(30)
  dailyNotifyHour       Int?
  createdAt             DateTime @default(now())
  updatedAt             DateTime @updatedAt

  user User @relation(fields: [userId], references: [id])
}

model Notification {
  id          String   @id @default(cuid())
  userId      String
  type        String
  channel     String   @default("email")
  title       String   @default("")
  body        String   @default("")
  scheduledAt DateTime?
  sentAt      DateTime?
  readAt      DateTime?
  payloadJson String?
  createdAt   DateTime @default(now())

  user User @relation(fields: [userId], references: [id])

  @@index([userId, type, createdAt])
  @@index([userId, scheduledAt])
  @@index([userId, sentAt])
}

model MockSession {
  id                 String   @id @default(cuid())
  userId             String
  qualificationCode  String   @default("otsu4")
  questionIds        String   @default("")
  startedAt          DateTime @default(now())
  endedAt            DateTime?
  durationSec        Int      @default(2700)
  scoreOverall       Int?
  perSubjectJson     String?
  flaggedSubjects    String   @default("")
  answersJson        String?
  createdAt          DateTime @default(now())
  updatedAt          DateTime @updatedAt

  user    User         @relation(fields: [userId], references: [id])
  answers MockAnswer[]

  @@index([userId, startedAt])
}

model MockAnswer {
  id          String   @id @default(cuid())
  sessionId   String
  userId      String
  questionId  String
  choiceId    String?
  isCorrect   Boolean?
  latencyMs   Int?
  subjectKey  String
  createdAt   DateTime @default(now())

  session MockSession @relation(fields: [sessionId], references: [id], onDelete: Cascade)
  user    User        @relation(fields: [userId], references: [id])

  @@index([sessionId])
  @@index([userId, createdAt])
}

model SrsState {
  id           String   @id @default(cuid())
  userId       String
  questionId   String
  ease         Float    @default(2.3)
  intervalDays Float    @default(0)
  repetitions  Int      @default(0)
  dueAt        DateTime @default(now())
  lastResult   String?
  createdAt    DateTime @default(now())
  updatedAt    DateTime @updatedAt

  user     User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  question Question @relation(fields: [questionId], references: [id], onDelete: Cascade)

  @@unique([userId, questionId])
  @@index([userId, dueAt])
}

model DrillPreset {
  id          String   @id @default(cuid())
  userId      String
  name        String
  filtersJson String
  position    Int      @default(0)
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@unique([userId, name])
  @@index([userId, createdAt])
}

model EventLog {
  id             String   @id @default(cuid())
  userId         String
  name           String
  propertiesJson String
  createdAt      DateTime @default(now())

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@index([userId, createdAt])
  @@index([name, createdAt])
}

model NotificationPreference {
  userId    String   @id
  enabled   Boolean  @default(false)
  remindAt  String   @default("20:00")
  timezone  String   @default("Asia/Tokyo")
  updatedAt DateTime @updatedAt

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)
}

model MissionProgress {
  id                    String   @id @default(cuid())
  userId                String
  date                  DateTime
  completedQuestions    Int      @default(0)
  minutes               Int      @default(0)
  targetQuestionsPerDay Int?
  streak                Int      @default(0)
  createdAt             DateTime @default(now())
  updatedAt             DateTime @updatedAt

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@unique([userId, date])
  @@index([userId, date])
}

model SupportTicket {
  id        String   @id @default(cuid())
  userId    String
  email     String
  subject   String
  body      String
  status    String   @default("open")
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  user User @relation(fields: [userId], references: [id])

  @@index([userId, createdAt])
  @@index([status, createdAt])
}

model ExplanationDraft {
  id           String   @id @default(cuid())
  questionId   String
  createdBy    String?
  status       String
  model        String?
  prompt       String?
  draftMd      String
  reviewerId   String?
  reviewedAt   DateTime?
  createdAt    DateTime @default(now())
  updatedAt    DateTime @updatedAt

  question Question @relation(fields: [questionId], references: [id])

  @@index([questionId, status])
}

model StripeEvent {
  id          String    @id
  type        String
  createdAt   DateTime  @default(now())
  processedAt DateTime?
}

model TagDictionary {
  id            String   @id @default(cuid())
  userId        String
  subjectKey    String
  canonicalTag  String
  displayName   String
  sortIndex     Int      @default(1000)
  hidden        Boolean  @default(false)
  createdAt     DateTime @default(now())
  updatedAt     DateTime @updatedAt

  @@unique([userId, subjectKey, canonicalTag])
  @@index([userId, subjectKey, sortIndex])
}
```

</details>

**変更点**: Line 6 の `provider = "sqlite"` を `provider = "postgresql"` に変更

---

### ステップ 4: PostgreSQL クライアントをインストール

```bash
npm install pg
```

---

### ステップ 5: Prisma クライアントを再生成

```bash
npx prisma generate
```

---

### ステップ 6: マイグレーションを作成・実行

#### 6-1. 開発環境でマイグレーションを作成（SQLite → PostgreSQL）

```bash
# DATABASE_URL を PostgreSQL に設定してマイグレーションを作成
DATABASE_URL=$POSTGRES_PRISMA_URL npx prisma migrate dev --name init_postgres
```

**Windows (PowerShell) の場合**:
```powershell
$env:$1=<REDACTED>require"; npx prisma migrate dev --name init_postgres
```

#### 6-2. 本番環境にマイグレーションを適用

Vercel に環境変数 `DATABASE_URL` を追加:

```bash
# POSTGRES_PRISMA_URL の値を DATABASE_URL としても追加
vercel env add DATABASE_URL production
# プロンプトが表示されたら、POSTGRES_PRISMA_URL の値を貼り付け
```

**または、CLI で直接設定**:
```bash
printf "postgres://default:xxxxx@xxx.postgres.vercel-storage.com:5432/verceldb?sslmode=require&pgbouncer=true" | vercel env add DATABASE_URL production
```

---

### ステップ 7: PrismaAdapter を再有効化

#### 7-1. src/lib/auth.ts を編集

**修正箇所**: Line 18

**修正前**:
```typescript
export const authOptions: NextAuthOptions = {
  // adapter: PrismaAdapter(prisma) as any, // Disabled for production: Vercel doesn't support SQLite
  session: { strategy: "jwt" },
```

**修正後**:
```typescript
export const authOptions: NextAuthOptions = {
  adapter: PrismaAdapter(prisma) as any,
  session: { strategy: "jwt" },
```

#### 7-2. signIn イベントを再有効化

**修正箇所**: Line 139-141

**修正前**:
```typescript
events: {
  async signIn({ user, profile }) {
    // Skip database updates in production (SQLite not supported on Vercel)
    if (process.env.NODE_ENV === "production") return;

    try {
      // ...
```

**修正後**:
```typescript
events: {
  async signIn({ user, profile }) {
    try {
      // ...
```

#### 7-3. コピー＆ペースト用の完全な auth.ts（重要部分のみ）

<details>
<summary>クリックして展開</summary>

```typescript
// src/lib/auth.ts
import type { NextAuthOptions } from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import CredentialsProvider from "next-auth/providers/credentials";
import { PrismaAdapter } from "@next-auth/prisma-adapter";
import { prisma } from "./prisma";
import { verifyPassword } from "./password";

function required(name: string): string {
  const v = process.env[name];
  if (!v) {
    throw new Error(`Missing env: ${name}`);
  }
  return v;
}

export const authOptions: NextAuthOptions = {
  adapter: PrismaAdapter(prisma) as any,  // ✅ 再有効化
  session: { strategy: "jwt" },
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
  providers: [
    CredentialsProvider({
      name: "メールアドレスでログイン",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(creds) {
        const email = (creds?.email || "").toLowerCase().trim();
        const password = creds?.password || "";

        if (!email || !password) return null;

        const user = await prisma.user.findUnique({ where: { email } });
        if (!user) return null;

        const ok = await verifyPassword(password, user.passwordHash);
        if (!ok) return null;

        return {
          id: user.id,
          name: user.name ?? "",
          email: user.email ?? "",
          image: user.image ?? null
        };
      },
    }),
    GoogleProvider({
      clientId: required("GOOGLE_CLIENT_ID"),
      clientSecret: required("GOOGLE_CLIENT_SECRET"),
      authorization: {
        params: {
          prompt: "consent",
          access_type: "offline",
          response_type: "code",
          scope: "openid email profile",
        },
      },
    }),
    {
      id: "line",
      name: "LINE",
      type: "oauth",
      wellKnown: "https://access.line.me/.well-known/openid-configuration",
      authorization: {
        params: {
          scope: "profile openid email",
        },
      },
      clientId: required("LINE_CLIENT_ID"),
      clientSecret: required("LINE_CLIENT_SECRET"),
      idToken: true,
      checks: ["pkce", "state"],
      profile(profile: any) {
        return {
          id: profile.sub,
          name: profile.name,
          email: profile.email,
          image: profile.picture,
        };
      },
    } as any,
  ],
  callbacks: {
    async jwt({ token, user, account, profile }) {
      if (user) {
        token.id = user.id;
        token.name = user.name ?? token.name ?? null;
        token.email = user.email ?? token.email ?? null;
        token.picture = user.image ?? token.picture ?? null;
      }

      if (!token.id && account) {
        token.id = account.providerAccountId;
      }

      if (!token.email && profile && typeof (profile as any).email === "string") {
        token.email = (profile as any).email;
      }
      if (!token.name && profile) {
        const p = profile as any;
        token.name = p.name ?? p.displayName ?? token.name ?? null;
      }

      return token;
    },
    async session({ session, token }) {
      session.user = {
        id: (token.sub ?? token.id) as string,
        name: (token.name as string | null) ?? session.user?.name ?? null,
        email: (token.email as string | null) ?? session.user?.email ?? null,
        image: (token.picture as string | null) ?? session.user?.image ?? null,
      };
      return session;
    },
    async redirect({ url, baseUrl }) {
      if (url.startsWith(baseUrl)) return url;
      if (url.startsWith("/")) return `${baseUrl}${url}`;
      return baseUrl;
    },
  },
  events: {
    async signIn({ user, profile }) {
      // ✅ production チェックを削除
      try {
        const data: { name?: string | null; email?: string | null } = {};
        const p = (profile ?? {}) as any;

        if (!user.name && (p.name || p.displayName)) {
          data.name = p.name ?? p.displayName ?? null;
        }
        if (!user.email && typeof p.email === "string") {
          data.email = p.email;
        }

        if (Object.keys(data).length > 0) {
          await prisma.user.update({ where: { id: user.id }, data });
        }
      } catch {
        // Non-critical - can be collected during onboarding
      }
    },
  },
  debug: process.env.NEXTAUTH_DEBUG === "true",
  pages: {
    signIn: "/signin",
    error: "/signin",
  },
};
```

</details>

---

### ステップ 8: コミット＆デプロイ

#### 8-1. 変更をコミット

```bash
git add -A
git commit -m "feat(db): migrate from SQLite to PostgreSQL

- Updated prisma/schema.prisma: provider = 'postgresql'
- Re-enabled PrismaAdapter in src/lib/auth.ts
- Removed production check in signIn event handler
- Added pg dependency for PostgreSQL client
- Created initial migration for PostgreSQL

Impact:
- User data will be persisted to database
- Stable session management with PrismaAdapter
- Full NextAuth functionality enabled

🤖 Generated with [Claude Code](https://claude.com/claude-code)

Co-Authored-By: Claude <noreply@anthropic.com>"
```

#### 8-2. Vercel にデプロイ

```bash
vercel --prod
```

---

## ✅ 完了確認チェックリスト

### Vercel Dashboard
- [ ] Postgres データベースが作成されている
- [ ] 環境変数 `POSTGRES_PRISMA_URL` が存在する
- [ ] 環境変数 `DATABASE_URL` が Production に追加されている

### ローカル環境
- [ ] `.env` に `POSTGRES_PRISMA_URL` を追加
- [ ] `prisma/schema.prisma` の provider を `postgresql` に変更
- [ ] `pg` パッケージをインストール
- [ ] Prisma クライアントを再生成
- [ ] マイグレーションを作成・実行

### コード修正
- [ ] `src/lib/auth.ts` で PrismaAdapter を再有効化
- [ ] signIn イベントハンドラーの production チェックを削除

### デプロイ
- [ ] 変更をコミット
- [ ] Vercel にデプロイ
- [ ] デプロイが成功（Ready ステータス）

### 動作確認
- [ ] 本番環境で Google ログインが成功
- [ ] 本番環境で LINE ログインが成功
- [ ] ダッシュボードにリダイレクトされる
- [ ] ユーザーデータがデータベースに保存される
- [ ] ログアウト後も再ログインでデータが保持される

---

## 🧪 動作確認

### 1. サインインページにアクセス
```
https://app.qualia-learning.org/signin
```

### 2. Google/LINE ログインをテスト
1. Google または LINE でサインイン
2. ダッシュボードにリダイレクトされることを確認
3. ユーザー名が表示されることを確認

### 3. データベースを確認（Vercel Dashboard）
1. Vercel Dashboard → Storage → Postgres
2. 「Data」タブを開く
3. `User` テーブルにレコードが追加されていることを確認
4. `Account` テーブルに OAuth プロバイダー情報が保存されていることを確認
5. `Session` テーブルにセッションが保存されていることを確認（adapter を使用する場合）

### 4. セッションの永続性を確認
1. ログイン
2. ブラウザを閉じる
3. ブラウザを再度開いて、同じURLにアクセス
4. **期待される結果**: ログイン状態が維持されている ✅

---

## 📝 トラブルシューティング

### エラー: "Can't reach database server"

**原因**: DATABASE_URL が正しく設定されていない

**解決**:
1. Vercel Dashboard で `POSTGRES_PRISMA_URL` をコピー
2. `.env` に正しく貼り付け
3. Vercel の環境変数 `DATABASE_URL` を確認

### エラー: "Invalid `prisma.user.create()` invocation"

**原因**: マイグレーションが実行されていない

**解決**:
```bash
# ローカルでマイグレーションを確認
npx prisma migrate status

# マイグレーションを適用
npx prisma migrate deploy
```

### エラー: "P2002: Unique constraint failed"

**原因**: 既に同じメールアドレスのユーザーが存在する

**解決**:
- 正常な動作です
- 既存のユーザーでログインを試みてください

---

## 📊 移行前後の比較

### 移行前（SQLite + JWT のみ）
- ❌ ユーザーデータが永続化されない
- ❌ ログアウトするとデータが失われる
- ❌ セッション管理が不安定
- ✅ Vercel でデプロイ可能（JWT のみ）

### 移行後（PostgreSQL + PrismaAdapter）
- ✅ ユーザーデータがデータベースに永続化
- ✅ ログアウト後も再ログインでデータが保持される
- ✅ 安定したセッション管理
- ✅ NextAuth の全機能が使用可能
- ✅ スケーラブルな本番環境

---

## 🎯 まとめ

### 実施した変更
1. ✅ Vercel Postgres データベースを作成
2. ✅ `prisma/schema.prisma` を PostgreSQL に変更
3. ✅ `DATABASE_URL` 環境変数を追加
4. ✅ `pg` パッケージをインストール
5. ✅ マイグレーションを作成・実行
6. ✅ PrismaAdapter を再有効化
7. ✅ signIn イベントハンドラーを修正
8. ✅ デプロイ

### 次のステップ
- 本番環境で動作確認
- 既存の SQLite データを PostgreSQL に移行（必要な場合）
- パフォーマンスモニタリング

---

**作成日**: 2025-10-19 03:20 (JST)
**最終更新**: 2025-10-19 03:20 (JST)
