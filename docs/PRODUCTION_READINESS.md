# Qualia 本番運用準備チェックリスト

**作成日**: 2025年10月16日
**対象**: Qualia（危険物乙4学習アプリ）
**ステータス**: 開発中 → 本番運用準備

---

## 📋 目次

1. [現在実装済みの機能](#現在実装済みの機能)
2. [本番運用に必須の機能](#本番運用に必須の機能)
3. [セキュリティ対策](#セキュリティ対策)
4. [パフォーマンス最適化](#パフォーマンス最適化)
5. [監視・ログ・アラート](#監視ログアラート)
6. [データベース運用](#データベース運用)
7. [決済・サブスクリプション](#決済サブスクリプション)
8. [法的対応](#法的対応)
9. [ユーザーサポート](#ユーザーサポート)
10. [デプロイ・インフラ](#デプロイインフラ)
11. [優先度別実装ロードマップ](#優先度別実装ロードマップ)

---

## ✅ 現在実装済みの機能

### コア機能

| 機能 | 状態 | 備考 |
|------|------|------|
| **問題データベース** | ✅ 完了 | 1,124問（重複解消済み） |
| **ドリル機能** | ✅ 完了 | アダプティブ学習、SRS対応 |
| **模擬試験** | ✅ 完了 | 本番形式シミュレーション |
| **学習履歴** | ✅ 完了 | 進捗管理、弱点分析 |
| **AI解説生成（PRO）** | ✅ 完了 | GPT-4による解説ドラフト |
| **フラッシュカード** | ✅ 完了 | SRS（間隔反復学習） |
| **サブスクリプション** | ✅ 完了 | Free/Light/Pro 3プラン |
| **Stripe決済** | ✅ 完了 | Webhook連携済み |
| **PWA対応** | ✅ 完了 | Service Worker、マニフェスト |
| **レスポンシブUI** | ✅ 完了 | モバイル・タブレット対応 |
| **ダークモード** | ✅ 完了 | WCAG AA準拠 |
| **問い合わせフォーム** | ✅ 完了 | Resend統合、reCAPTCHA対応 |
| **法的文書** | ✅ 完了 | 利用規約、プライバシーポリシー、特商法 |

### 管理機能

| 機能 | 状態 | 備考 |
|------|------|------|
| **管理者ダッシュボード** | ✅ 完了 | KPI、ユーザー管理 |
| **問題インポート** | ✅ 完了 | CSV/JSON対応 |
| **AI解説レビュー** | ✅ 完了 | 承認/却下フロー |
| **タグ管理** | ✅ 完了 | マージ、リネーム機能 |
| **サポートチケット** | ✅ 完了 | 基本的な問い合わせ管理 |

### データモデル

| モデル | 状態 | 備考 |
|--------|------|------|
| User | ✅ 完了 | email、role、通知設定 |
| Subscription | ✅ 完了 | Stripe連携 |
| Question/Choice | ✅ 完了 | 1,124問の問題データ |
| DrillSession/Answer | ✅ 完了 | 学習履歴追跡 |
| MockSession/Answer | ✅ 完了 | 模試結果記録 |
| SrsState | ✅ 完了 | 間隔反復学習状態 |
| MissionProgress | ✅ 完了 | デイリーミッション |
| EventLog | ✅ 完了 | ユーザー行動ログ |
| ExplanationDraft | ✅ 完了 | AI生成解説管理 |
| NotificationPreference | ✅ 完了 | 通知設定 |

---

## 🔴 本番運用に必須の機能

### 1. 認証・認可システムの強化

#### 現状の問題

```typescript
// src/lib/authn.ts
export async function getAuthedUser(req: Request) {
  let email = req.headers.get('x-user-email')?.toLowerCase() || '';
  if (!email) {
    email = 'demo@example.com'; // ⚠️ 本番では危険
  }
  // ...
}
```

```typescript
// src/lib/mockNextAuth.tsx
export async function signIn(_provider?: string, options: SignInOptions = {}) {
  const email = options.email?.toString() ?? "";
  const password = options.password?.toString() ?? "";
  if (email !== "demo@example.com" || password !== "demo") {
    return { ok: false, error: "Invalid credentials", status: 401, url: null };
  }
  // ⚠️ ハードコードされた認証情報
}
```

#### 必要な対応

- ❌ **現状**: localStorage + ヘッダーベースの擬似認証
- ✅ **必要**: 本物の認証システム

#### 推奨実装オプション

**オプションA: Next-Auth v5 (Auth.js)**

```bash
npm install next-auth@beta @auth/prisma-adapter
```

利点:
- メール/パスワード認証
- OAuth対応（Google、GitHub等）
- CSRF保護内蔵
- セッション管理

**オプションB: Clerk**

```bash
npm install @clerk/nextjs
```

利点:
- UI完備
- MFA対応
- 高速導入
- 管理画面提供

**オプションC: Supabase Auth**

```bash
npm install @supabase/supabase-js
```

利点:
- メール認証
- ソーシャルログイン
- RLS（Row Level Security）

#### 実装タスク

1. **認証プロバイダーの選定と導入**
   - Next-Auth v5 を推奨（Prismaと統合しやすい）

2. **既存コードの置き換え**
   - `src/lib/mockNextAuth.tsx` → 本物のNext-Auth
   - `src/lib/authn.ts` → セッション検証
   - `x-user-email` ヘッダー → JWTセッション

3. **セッション管理**
   ```typescript
   // 例: Next-Auth v5
   import { auth } from "@/lib/auth";

   export async function getAuthedUser(req: Request) {
     const session = await auth();
     if (!session?.user?.email) return null;
     const user = await prisma.user.findUnique({
       where: { email: session.user.email }
     });
     return user;
   }
   ```

4. **ミドルウェア保護**
   ```typescript
   // src/middleware.ts
   export { auth as middleware } from "@/lib/auth";

   export const config = {
     matcher: ['/dashboard/:path*', '/admin/:path*', '/api/:path*']
   };
   ```

---

### 2. メール認証とパスワードリセット

#### 必要機能

- ✅ **メール送信基盤**: Resend（実装済み）
- ❌ **認証メール送信**: 未実装
- ❌ **パスワードリセットフロー**: 未実装
- ❌ **メールアドレス変更**: 未実装

#### 実装タスク

1. **メール認証テンプレート作成**
   - `src/lib/mail/templates.ts` に追加
   - 件名: 「【Qualia】メールアドレスの確認」
   - 本文: 認証リンク（有効期限24時間）

2. **パスワードリセットフロー**
   - トークン生成: `crypto.randomUUID()`
   - トークン保存: Prisma `PasswordResetToken` モデル
   - メール送信: Resend経由
   - トークン検証: 有効期限チェック

3. **APIエンドポイント**
   ```
   POST /api/auth/forgot-password
   POST /api/auth/reset-password
   POST /api/auth/verify-email
   ```

---

### 3. 環境変数の整備

#### 現在の `.env.example`

```env
DATABASE_URL="file:./prisma/dev.db"
FREE_DAILY_LIMIT=10
LIGHT_DAILY_LIMIT=100
RESEND_API_KEY=re_xxx
MAIL_FROM="Qualia <no-reply@qualia-learning.org>"
MAIL_TO_ADMIN="qualia.sikaku@gmail.com"
```

#### 不足している環境変数

```env
# ============================================
# 本番運用に必須
# ============================================

# アプリケーション
NODE_ENV=production
NEXT_PUBLIC_APP_URL=https://qualia-learning.org
NEXT_PUBLIC_API_URL=https://qualia-learning.org/api

# 認証（Next-Auth）
NEXTAUTH_URL=https://qualia-learning.org
NEXTAUTH_SECRET=<openssl rand -base64 32>

# データベース（本番）
$1=<REDACTED>public
# または
DATABASE_URL=mysql://user:pass@host:3306/qualia_prod

# Stripe（本番キー）
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_live_xxx
STRIPE_SECRET_KEY=sk_live_xxx
STRIPE_WEBHOOK_SECRET=whsec_xxx
STRIPE_PRICE_LIGHT=price_xxx  # 月額980円
STRIPE_PRICE_PRO=price_yyy    # 月額1480円

# OpenAI（AI解説生成）
OPENAI_API_KEY=sk-proj-xxx
OPENAI_MODEL=gpt-4-turbo-preview
OPENAI_MAX_TOKENS=2000

# Resend（既存）
RESEND_API_KEY=re_xxx
MAIL_FROM="Qualia <no-reply@qualia-learning.org>"
MAIL_TO_ADMIN="support@qualia-learning.org"

# reCAPTCHA v3
NEXT_PUBLIC_RECAPTCHA_SITE_KEY=6Lxxx
RECAPTCHA_SECRET_KEY=6Lxxx

# 監視・ログ
SENTRY_DSN=https://xxx@sentry.io/xxx
SENTRY_AUTH_TOKEN=xxx

# Redis（セッション・キャッシュ・レート制限）
REDIS_URL=redis://localhost:6379
# または
UPSTASH_REDIS_REST_URL=https://xxx.upstash.io
UPSTASH_REDIS_REST_TOKEN=xxx

# Vercel Analytics（オプション）
NEXT_PUBLIC_VERCEL_ANALYTICS_ID=xxx

# 使用制限
FREE_DAILY_LIMIT=10
LIGHT_DAILY_LIMIT=100
PRO_DAILY_LIMIT=999999

# CORS設定
ALLOWED_ORIGINS=https://qualia-learning.org,https://www.qualia-learning.org

# セキュリティ
RATE_LIMIT_WINDOW_MS=900000  # 15分
RATE_LIMIT_MAX_REQUESTS=100
```

---

### 4. データベースの本番対応

#### 現状の問題

- **SQLite使用**: 開発用途には最適だが、本番では不向き
- **スケーラビリティ**: 同時接続制限あり
- **バックアップ**: 自動バックアップ機構なし

#### 推奨アクション

**オプションA: PostgreSQL（推奨）**

利点:
- 本番環境で広く使用
- 高度なクエリ最適化
- JSONB型でフレキシブルなデータ保存
- Vercel Postgresとの統合が容易

```bash
# Vercel Postgres
vercel env add DATABASE_URL

# または Supabase
# 無料枠あり、PostgreSQL + リアルタイム機能
```

**オプションB: PlanetScale（MySQL互換）**

利点:
- サーバーレスMySQL
- 自動スケーリング
- ブランチング機能（DBのGit的管理）

#### 移行手順

1. **Prisma マイグレーション生成**
   ```bash
   npx prisma migrate dev --name init_postgres
   ```

2. **本番DB作成**
   - Vercel Postgres、Supabase、PlanetScale等で作成

3. **環境変数設定**
   ```env
   $1=<REDACTED>public"
   ```

4. **マイグレーション実行**
   ```bash
   npx prisma migrate deploy
   ```

5. **データ移行**
   ```bash
   # SQLiteからPostgreSQLへ
   npm install -g pgloader
   pgloader ./prisma/dev.db postgresql://localhost/qualia_prod
   ```

---

### 5. エラー監視・ログ管理

#### 現状の問題

```typescript
// 散在するconsole.log
console.log("User authenticated:", email);
console.error("Failed to send email:", error);
```

- ❌ エラー追跡なし
- ❌ 集中ログ管理なし
- ❌ アラート通知なし

#### 推奨実装

**Sentry導入（エラー追跡）**

```bash
npm install @sentry/nextjs
```

設定:
```typescript
// sentry.client.config.ts
import * as Sentry from "@sentry/nextjs";

Sentry.init({
  dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,
  environment: process.env.NODE_ENV,
  tracesSampleRate: 0.1,
  beforeSend(event) {
    // PII（個人情報）除外
    if (event.user) {
      delete event.user.email;
    }
    return event;
  }
});
```

**構造化ログ（Pino推奨）**

```bash
npm install pino pino-pretty
```

```typescript
// src/lib/logger.ts
import pino from 'pino';

export const logger = pino({
  level: process.env.LOG_LEVEL || 'info',
  transport: {
    target: 'pino-pretty',
    options: { colorize: true }
  }
});

// 使用例
logger.info({ userId, action: 'drill_start' }, 'User started drill');
logger.error({ err, email }, 'Failed to send email');
```

**アクションアイテム**

1. Sentryプロジェクト作成
2. `@sentry/nextjs` インストール
3. エラーバウンダリ設置
4. `console.log` → `logger.*` 置き換え
5. Slack/Discord Webhook連携

---

### 6. レート制限の強化

#### 現状

- ✅ 問い合わせフォーム: 3回/5分（IPベース）
- ❌ API全般: レート制限なし

#### 必要な実装

**Redis + Upstashでレート制限**

```bash
npm install @upstash/redis @upstash/ratelimit
```

```typescript
// src/lib/ratelimit.ts
import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

const redis = new Redis({
  url: process.env.UPSTASH_REDIS_REST_URL!,
  token: process.env.UPSTASH_REDIS_REST_TOKEN!,
});

// API全般: 100回/15分
export const apiLimiter = new Ratelimit({
  redis,
  limiter: Ratelimit.slidingWindow(100, "15 m"),
  prefix: "@ratelimit/api",
});

// ログイン試行: 5回/1時間
export const authLimiter = new Ratelimit({
  redis,
  limiter: Ratelimit.slidingWindow(5, "1 h"),
  prefix: "@ratelimit/auth",
});

// 使用例
export async function checkRateLimit(identifier: string) {
  const { success, limit, remaining, reset } = await apiLimiter.limit(identifier);
  if (!success) {
    throw new Error(`Rate limit exceeded. Try again at ${new Date(reset)}`);
  }
  return { limit, remaining, reset };
}
```

**ミドルウェアで適用**

```typescript
// src/middleware.ts
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { apiLimiter } from '@/lib/ratelimit';

export async function middleware(request: NextRequest) {
  const ip = request.ip ?? '127.0.0.1';
  const { success, limit, remaining, reset } = await apiLimiter.limit(ip);

  if (!success) {
    return NextResponse.json(
      { error: 'Too many requests', reset },
      {
        status: 429,
        headers: {
          'X-RateLimit-Limit': limit.toString(),
          'X-RateLimit-Remaining': '0',
          'X-RateLimit-Reset': reset.toString(),
        },
      }
    );
  }

  const response = NextResponse.next();
  response.headers.set('X-RateLimit-Limit', limit.toString());
  response.headers.set('X-RateLimit-Remaining', remaining.toString());
  return response;
}

export const config = {
  matcher: '/api/:path*',
};
```

---

### 7. HTTPS/セキュリティヘッダー

#### 必須セキュリティヘッダー

```typescript
// next.config.ts
const nextConfig: NextConfig = {
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          {
            key: 'X-DNS-Prefetch-Control',
            value: 'on'
          },
          {
            key: 'Strict-Transport-Security',
            value: 'max-age=63072000; includeSubDomains; preload'
          },
          {
            key: 'X-Frame-Options',
            value: 'SAMEORIGIN'
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff'
          },
          {
            key: 'X-XSS-Protection',
            value: '1; mode=block'
          },
          {
            key: 'Referrer-Policy',
            value: 'origin-when-cross-origin'
          },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=()'
          },
          {
            key: 'Content-Security-Policy',
            value: "default-src 'self'; script-src 'self' 'unsafe-eval' 'unsafe-inline' https://js.stripe.com; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:; font-src 'self' data:; connect-src 'self' https://api.stripe.com;"
          }
        ]
      }
    ];
  }
};
```

---

### 8. バックアップ戦略

#### データベースバックアップ

**自動バックアップスクリプト**

```bash
#!/bin/bash
# scripts/backup-db.sh

DATE=$(date +%Y-%m-%d-%H%M%S)
BACKUP_DIR="./backups"
DB_URL=$DATABASE_URL

mkdir -p $BACKUP_DIR

# PostgreSQL
pg_dump $DB_URL > $BACKUP_DIR/backup-$DATE.sql
gzip $BACKUP_DIR/backup-$DATE.sql

# S3にアップロード（オプション）
aws s3 cp $BACKUP_DIR/backup-$DATE.sql.gz s3://qualia-backups/

# 7日以上古いバックアップを削除
find $BACKUP_DIR -name "backup-*.sql.gz" -mtime +7 -delete

echo "Backup completed: backup-$DATE.sql.gz"
```

**Cron設定**

```bash
# 毎日午前3時にバックアップ
0 3 * * * /home/qualia/scripts/backup-db.sh
```

#### ファイルバックアップ

- 問題データ（data/）
- アップロードファイル（public/uploads/）
- 環境変数（.env.production）

---

### 9. 使用制限の監視とアラート

#### 実装タスク

1. **使用量ダッシュボード**
   ```typescript
   // src/app/api/admin/usage/stats/route.ts
   export async function GET() {
     const stats = await prisma.$queryRaw`
       SELECT
         u.email,
         s.planCode,
         COUNT(da.id) as dailyCount,
         DATE(da.createdAt) as date
       FROM User u
       LEFT JOIN Subscription s ON s.userId = u.id
       LEFT JOIN DrillAnswer da ON da.userId = u.id
       WHERE da.createdAt >= DATE('now', '-1 day')
       GROUP BY u.id, DATE(da.createdAt)
       HAVING dailyCount > 100
     `;
     return Response.json(stats);
   }
   ```

2. **制限超過アラート**
   ```typescript
   // Slackに通知
   if (used >= limit * 0.9) {
     await fetch(process.env.SLACK_WEBHOOK_URL, {
       method: 'POST',
       body: JSON.stringify({
         text: `⚠️ User ${email} approaching limit: ${used}/${limit}`
       })
     });
   }
   ```

---

### 10. パフォーマンステスト

#### 必要なテスト

1. **負荷テスト**
   ```bash
   npm install -g artillery
   ```

   ```yaml
   # artillery-config.yml
   config:
     target: 'https://qualia-learning.org'
     phases:
       - duration: 60
         arrivalRate: 10
         name: Warm up
       - duration: 120
         arrivalRate: 50
         name: Sustained load
   scenarios:
     - name: "Drill session"
       flow:
         - get:
             url: "/api/drill/next"
         - post:
             url: "/api/drill/answer"
             json:
               questionId: "{{ questionId }}"
               choiceId: "{{ choiceId }}"
   ```

   実行:
   ```bash
   artillery run artillery-config.yml
   ```

2. **Lighthouse CI**
   ```bash
   npm install -g @lhci/cli
   ```

   ```javascript
   // lighthouserc.js
   module.exports = {
     ci: {
       collect: {
         url: ['http://localhost:3000/', 'http://localhost:3000/dashboard'],
         numberOfRuns: 3,
       },
       assert: {
         preset: 'lighthouse:recommended',
         assertions: {
           'categories:performance': ['warn', { minScore: 0.9 }],
           'categories:accessibility': ['error', { minScore: 0.95 }],
         },
       },
     },
   };
   ```

---

## 🔒 セキュリティ対策

### 実装済み

- ✅ HTTPS（Vercelデプロイ時自動）
- ✅ CSRF保護（問い合わせフォーム）
- ✅ reCAPTCHA v3
- ✅ SQLインジェクション対策（Prisma ORM）
- ✅ XSS対策（React自動エスケープ）

### 追加で必要

- ❌ **認証システム** → Next-Auth v5
- ❌ **JWTセッション** → httpOnly Cookie
- ❌ **RBAC（役割ベースアクセス制御）** → admin/user分離
- ❌ **APIキーローテーション** → Stripe/OpenAI/Resend
- ❌ **セキュリティ監査ログ** → 全API操作の記録
- ❌ **入力サニタイゼーション** → DOMPurify導入
- ❌ **依存関係の脆弱性スキャン** → `npm audit`自動化

#### 推奨ツール

**Snyk（脆弱性スキャン）**

```bash
npm install -g snyk
snyk auth
snyk test
snyk monitor
```

**DOMPurify（XSS対策）**

```bash
npm install dompurify
npm install -D @types/dompurify
```

```typescript
import DOMPurify from 'dompurify';

const clean = DOMPurify.sanitize(userInput);
```

---

## ⚡ パフォーマンス最適化

### 実装済み

- ✅ Next.js Image最適化
- ✅ コード分割（Dynamic Imports）
- ✅ Turbopack（開発環境）
- ✅ PWA（Service Worker）

### 追加で必要

#### 1. データベースインデックス最適化

```prisma
model DrillAnswer {
  // ...
  @@index([userId, createdAt]) // 既存
  @@index([questionId, isCorrect]) // 追加: 正答率計算用
  @@index([sessionId, createdAt]) // 追加: セッション取得用
}

model Question {
  // ...
  @@index([examSlug, isActive, difficulty]) // 追加: 問題フィルタリング用
  @@index([subjectCode, tags]) // 追加: タグ検索用
}
```

#### 2. Redis キャッシュ

```typescript
// src/lib/cache.ts
import { Redis } from '@upstash/redis';

const redis = new Redis({
  url: process.env.UPSTASH_REDIS_REST_URL!,
  token: process.env.UPSTASH_REDIS_REST_TOKEN!,
});

export async function getCached<T>(
  key: string,
  fetcher: () => Promise<T>,
  ttl: number = 3600
): Promise<T> {
  const cached = await redis.get(key);
  if (cached) return cached as T;

  const fresh = await fetcher();
  await redis.setex(key, ttl, JSON.stringify(fresh));
  return fresh;
}

// 使用例
const questions = await getCached(
  `questions:${examSlug}:${subject}`,
  () => prisma.question.findMany({ where: { examSlug, subject } }),
  3600 // 1時間キャッシュ
);
```

#### 3. React Query（データフェッチング最適化）

```bash
npm install @tanstack/react-query
```

```typescript
// src/app/layout.tsx
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60 * 1000, // 1分
      cacheTime: 5 * 60 * 1000, // 5分
    },
  },
});

export default function RootLayout({ children }) {
  return (
    <QueryClientProvider client={queryClient}>
      {children}
    </QueryClientProvider>
  );
}
```

#### 4. 画像最適化

- ✅ Next.js `<Image>` 使用済み
- ❌ WebP変換自動化
- ❌ 画像CDN（Cloudinary / Cloudflare Images）

#### 5. Bundle サイズ削減

```bash
# Bundle analyzer導入
npm install @next/bundle-analyzer
```

```typescript
// next.config.ts
import withBundleAnalyzer from '@next/bundle-analyzer';

const bundleAnalyzer = withBundleAnalyzer({
  enabled: process.env.ANALYZE === 'true',
});

export default bundleAnalyzer(nextConfig);
```

実行:
```bash
ANALYZE=true npm run build
```

---

## 📊 監視・ログ・アラート

### 必須監視項目

| 項目 | ツール | 優先度 |
|------|--------|--------|
| エラー率 | Sentry | 🔴 高 |
| レスポンス時間 | Vercel Analytics | 🔴 高 |
| DB接続数 | PgBouncer + Grafana | 🟡 中 |
| メモリ使用率 | Vercel Metrics | 🟡 中 |
| ディスク容量 | Vercel Dashboard | 🟡 中 |
| Stripe Webhook失敗 | Stripe Dashboard | 🔴 高 |
| メール送信失敗 | Resend Dashboard | 🔴 高 |
| API使用量超過 | カスタムアラート | 🟡 中 |

### アラート設定例

**Vercel Cron（ヘルスチェック）**

```typescript
// src/app/api/cron/health-check/route.ts
export async function GET() {
  const checks = {
    database: await checkDatabase(),
    redis: await checkRedis(),
    stripe: await checkStripe(),
    resend: await checkResend(),
  };

  const allHealthy = Object.values(checks).every(v => v === 'ok');

  if (!allHealthy) {
    await sendSlackAlert({
      text: '🚨 Health check failed',
      blocks: [
        {
          type: 'section',
          text: {
            type: 'mrkdwn',
            text: `\`\`\`${JSON.stringify(checks, null, 2)}\`\`\``
          }
        }
      ]
    });
  }

  return Response.json(checks);
}

async function checkDatabase() {
  try {
    await prisma.$queryRaw`SELECT 1`;
    return 'ok';
  } catch (err) {
    return 'error';
  }
}
```

**vercel.json**

```json
{
  "crons": [
    {
      "path": "/api/cron/health-check",
      "schedule": "*/5 * * * *"
    }
  ]
}
```

---

## 💾 データベース運用

### マイグレーション戦略

1. **開発環境**
   ```bash
   npx prisma migrate dev --name add_new_feature
   ```

2. **本番環境**
   ```bash
   # Vercel環境変数にDATABASE_URL設定後
   npx prisma migrate deploy
   ```

3. **ロールバック**
   ```bash
   # 前のマイグレーションに戻す
   npx prisma migrate resolve --rolled-back 20250116_add_feature
   ```

### データ整合性チェック

```typescript
// scripts/check-data-integrity.ts
import { prisma } from '@/lib/prisma';

async function checkIntegrity() {
  // 孤立したDrillAnswer（存在しないQuestionを参照）
  const orphanedAnswers = await prisma.drillAnswer.findMany({
    where: {
      question: null
    }
  });

  console.log(`Orphaned answers: ${orphanedAnswers.length}`);

  // 重複したQuestion.slug
  const duplicateSlugs = await prisma.$queryRaw`
    SELECT slug, COUNT(*) as count
    FROM Question
    GROUP BY slug
    HAVING count > 1
  `;

  console.log(`Duplicate slugs:`, duplicateSlugs);
}

checkIntegrity();
```

---

## 💳 決済・サブスクリプション

### 実装済み

- ✅ Stripe統合
- ✅ Webhook処理
- ✅ サブスクリプション管理
- ✅ プラン変更

### 追加で必要

#### 1. テストモードと本番モードの分離

```env
# .env.development
STRIPE_SECRET_KEY=sk_test_xxx
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_xxx

# .env.production
STRIPE_SECRET_KEY=sk_live_xxx
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_live_xxx
```

#### 2. 請求書・領収書の発行

```typescript
// src/app/api/billing/invoices/route.ts（既存）
// 拡張: PDFダウンロード機能
import PDFDocument from 'pdfkit';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const invoiceId = searchParams.get('id');

  const invoice = await stripe.invoices.retrieve(invoiceId);

  // PDF生成
  const doc = new PDFDocument();
  doc.text(`請求書番号: ${invoice.number}`);
  doc.text(`金額: ¥${invoice.amount_paid / 100}`);
  // ...

  const buffer = await streamToBuffer(doc);

  return new Response(buffer, {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="invoice-${invoice.number}.pdf"`
    }
  });
}
```

#### 3. サブスクリプションキャンセル時の対応

```typescript
// Webhook処理拡張
case 'customer.subscription.deleted':
  // ユーザーデータは保持、機能制限のみ
  await prisma.subscription.update({
    where: { stripeSubscriptionId: subscription.id },
    data: {
      status: 'canceled',
      planCode: 'free' // Freeプランにダウングレード
    }
  });

  // キャンセル理由アンケート送信
  await sendCancellationSurvey(user.email);
  break;
```

#### 4. 決済失敗時のリトライとアラート

```typescript
case 'invoice.payment_failed':
  const attempt = invoice.attempt_count;

  if (attempt === 1) {
    // 1回目の失敗: ユーザーにメール通知
    await sendPaymentFailedEmail(customer.email);
  } else if (attempt === 3) {
    // 3回目の失敗: サブスクリプション停止予告
    await sendSubscriptionWarning(customer.email);
  } else if (attempt >= 4) {
    // 4回目の失敗: サブスクリプション停止
    await cancelSubscription(subscription.id);
  }
  break;
```

---

## ⚖️ 法的対応

### 実装済み

- ✅ 利用規約 ([src/app/terms/page.tsx](src/app/terms/page.tsx))
- ✅ プライバシーポリシー ([src/app/privacy/page.tsx](src/app/privacy/page.tsx))
- ✅ 特定商取引法表記 ([src/app/legal/page.tsx](src/app/legal/page.tsx))

### 追加で必要

#### 1. Cookie同意バナー（GDPR/ePrivacy対応）

```bash
npm install react-cookie-consent
```

```typescript
// src/components/CookieConsent.tsx
import CookieConsent from "react-cookie-consent";

export function CookieBanner() {
  return (
    <CookieConsent
      location="bottom"
      buttonText="同意する"
      declineButtonText="拒否"
      enableDeclineButton
      cookieName="qualia-cookie-consent"
      style={{ background: "#2B373B" }}
      buttonStyle={{ background: "#4CAF50", color: "#fff" }}
      onAccept={() => {
        // Google Analytics等を有効化
        window.gtag('consent', 'update', {
          analytics_storage: 'granted'
        });
      }}
    >
      このサイトではCookieを使用して、サービスの品質向上に役立てています。
      詳しくは<a href="/privacy">プライバシーポリシー</a>をご覧ください。
    </CookieConsent>
  );
}
```

#### 2. データエクスポート機能（GDPR対応）

```typescript
// src/app/api/users/me/export/route.ts
export async function GET(request: Request) {
  const user = await getAuthedUser(request);

  const userData = {
    profile: await prisma.user.findUnique({ where: { id: user.id } }),
    drillSessions: await prisma.drillSession.findMany({ where: { userId: user.id } }),
    drillAnswers: await prisma.drillAnswer.findMany({ where: { userId: user.id } }),
    mockSessions: await prisma.mockSession.findMany({ where: { userId: user.id } }),
    subscription: await prisma.subscription.findUnique({ where: { userId: user.id } }),
    // ... その他すべてのユーザーデータ
  };

  return new Response(JSON.stringify(userData, null, 2), {
    headers: {
      'Content-Type': 'application/json',
      'Content-Disposition': `attachment; filename="qualia-data-${user.id}.json"`
    }
  });
}
```

#### 3. アカウント削除機能（GDPR対応）

```typescript
// src/app/api/users/me/delete/route.ts
export async function DELETE(request: Request) {
  const user = await getAuthedUser(request);

  // Stripe顧客削除
  if (user.subscription?.stripeCustomerId) {
    await stripe.customers.del(user.subscription.stripeCustomerId);
  }

  // ユーザーデータ完全削除（カスケード）
  await prisma.user.delete({ where: { id: user.id } });

  return Response.json({ message: 'アカウントが削除されました' });
}
```

---

## 🛠️ ユーザーサポート

### 実装済み

- ✅ 問い合わせフォーム ([src/app/contact/page.tsx](src/app/contact/page.tsx))
- ✅ FAQ API ([src/app/api/support/faq/route.ts](src/app/api/support/faq/route.ts))
- ✅ サポートチケット ([src/app/api/support/tickets/route.ts](src/app/api/support/tickets/route.ts))

### 追加で必要

#### 1. チャットサポート（オプション）

**Intercom導入**

```bash
npm install react-use-intercom
```

```typescript
// src/app/layout.tsx
import { IntercomProvider } from 'react-use-intercom';

export default function RootLayout({ children }) {
  return (
    <IntercomProvider appId={process.env.NEXT_PUBLIC_INTERCOM_APP_ID!}>
      {children}
    </IntercomProvider>
  );
}
```

#### 2. ヘルプセンター

- Notion、Gitbook、またはカスタムMDXベースのドキュメント
- 検索機能
- カテゴリー分け（使い方、料金、技術的な問題）

#### 3. ステータスページ

**Statuspage.io または カスタム実装**

```typescript
// src/app/status/page.tsx
export default async function StatusPage() {
  const services = [
    { name: 'Webアプリ', status: await checkWebApp() },
    { name: 'API', status: await checkAPI() },
    { name: 'データベース', status: await checkDB() },
    { name: 'Stripe決済', status: await checkStripe() },
  ];

  return (
    <div>
      <h1>システムステータス</h1>
      {services.map(s => (
        <div key={s.name}>
          {s.name}: {s.status === 'ok' ? '✅ 正常' : '❌ 障害'}
        </div>
      ))}
    </div>
  );
}
```

---

## 🚀 デプロイ・インフラ

### 推奨デプロイ先

**Vercel（推奨）**

利点:
- Next.js公式プラットフォーム
- 自動HTTPS
- エッジファンクション
- プレビューデプロイ
- Analytics内蔵

セットアップ:
```bash
npm install -g vercel
vercel login
vercel --prod
```

環境変数設定:
```bash
vercel env add DATABASE_URL production
vercel env add STRIPE_SECRET_KEY production
vercel env add NEXTAUTH_SECRET production
# ... その他すべての環境変数
```

### CI/CD パイプライン

**GitHub Actions**

```yaml
# .github/workflows/ci.yml
name: CI

on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: 20
      - run: npm ci
      - run: npm run lint
      - run: npm run build
      - run: npx playwright test

  deploy:
    needs: test
    if: github.ref == 'refs/heads/main'
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: amondnet/vercel-action@v25
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}
          vercel-org-id: ${{ secrets.VERCEL_ORG_ID }}
          vercel-project-id: ${{ secrets.VERCEL_PROJECT_ID }}
          vercel-args: '--prod'
```

### データベースマイグレーション自動化

```yaml
# .github/workflows/migrate.yml
name: Database Migration

on:
  workflow_dispatch:  # 手動トリガー

jobs:
  migrate:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
      - run: npm ci
      - run: npx prisma migrate deploy
        env:
          DATABASE_URL: ${{ secrets.DATABASE_URL }}
```

---

## 📋 優先度別実装ロードマップ

### 🔴 Phase 1: 本番リリース前（必須）

**期間**: 2-3週間

| タスク | 工数 | 担当 |
|--------|------|------|
| 1. **認証システム導入（Next-Auth v5）** | 3日 | バックエンド |
| 2. **PostgreSQL移行** | 2日 | インフラ |
| 3. **環境変数整備** | 0.5日 | DevOps |
| 4. **Sentry導入（エラー監視）** | 1日 | DevOps |
| 5. **セキュリティヘッダー設定** | 0.5日 | フロント |
| 6. **Stripe本番キー設定** | 0.5日 | バックエンド |
| 7. **データベースバックアップ設定** | 1日 | インフラ |
| 8. **レート制限強化（Redis）** | 2日 | バックエンド |
| 9. **Lighthouseスコア90+達成** | 2日 | フロント |
| 10. **負荷テスト実施** | 1日 | QA |

**計**: 約13.5日

### 🟡 Phase 2: リリース直後（重要）

**期間**: 1-2週間

| タスク | 工数 |
|--------|------|
| 1. **構造化ログ（Pino）導入** | 1日 |
| 2. **ヘルスチェックCron設定** | 0.5日 |
| 3. **Slack/Discordアラート連携** | 1日 |
| 4. **Cookie同意バナー** | 0.5日 |
| 5. **データエクスポート機能** | 1日 |
| 6. **アカウント削除機能** | 1日 |
| 7. **請求書PDF生成** | 2日 |
| 8. **ステータスページ** | 1日 |
| 9. **Redisキャッシュ導入** | 2日 |
| 10. **React Query導入** | 2日 |

**計**: 約12日

### 🟢 Phase 3: 成長フェーズ（オプション）

**期間**: 継続的

- チャットサポート（Intercom）
- ヘルプセンター構築
- A/Bテスト基盤
- 多言語対応（i18n）
- モバイルアプリ（React Native）
- API公開（サードパーティ連携）
- マーケティングオートメーション
- アナリティクスダッシュボード拡充

---

## 📝 チェックリスト（本番リリース前）

### 認証・セキュリティ

- [ ] Next-Auth v5 導入完了
- [ ] パスワードリセット機能実装
- [ ] メール認証実装
- [ ] RBAC（admin/user）検証
- [ ] セキュリティヘッダー設定
- [ ] HTTPS強制
- [ ] reCAPTCHA v3 動作確認
- [ ] レート制限テスト

### データベース

- [ ] PostgreSQL/MySQL移行完了
- [ ] マイグレーション実行確認
- [ ] インデックス最適化
- [ ] バックアップ自動化設定
- [ ] リストア手順確認

### 決済

- [ ] Stripe本番キー設定
- [ ] Webhook署名検証
- [ ] テスト決済成功
- [ ] サブスクリプション変更テスト
- [ ] キャンセルフローテスト
- [ ] 請求書発行確認

### 監視・ログ

- [ ] Sentry設定完了
- [ ] エラーアラート通知確認
- [ ] ヘルスチェックCron動作確認
- [ ] ログ集約設定
- [ ] パフォーマンスメトリクス確認

### パフォーマンス

- [ ] Lighthouse スコア 90+ 達成
- [ ] Core Web Vitals 合格
- [ ] 負荷テスト実施（100 req/s）
- [ ] データベースクエリ最適化
- [ ] 画像最適化確認

### 法的対応

- [ ] 利用規約公開
- [ ] プライバシーポリシー公開
- [ ] 特商法表記公開
- [ ] Cookie同意バナー実装
- [ ] データエクスポート機能実装
- [ ] アカウント削除機能実装

### デプロイ

- [ ] 本番環境構築（Vercel）
- [ ] 環境変数設定完了
- [ ] CI/CDパイプライン構築
- [ ] ドメイン設定（DNS）
- [ ] SSL証明書確認
- [ ] ステージング環境テスト

### ドキュメント

- [ ] README更新
- [ ] API ドキュメント作成
- [ ] 管理者マニュアル作成
- [ ] ランブック（障害対応手順書）作成

---

## 📞 次のアクション

### 即座に着手すべきタスク

1. **Next-Auth v5 導入**
   - 最も重要な依存関係
   - 他の機能（セッション、RBAC）に影響

2. **PostgreSQL 移行**
   - 本番運用の基盤
   - データ量が増える前に実施

3. **Sentry 導入**
   - エラー検知の生命線
   - リリース後すぐに必要

4. **環境変数整備**
   - 全機能で必要
   - セキュリティの要

### 推奨実装順序

```
Week 1:
  Day 1-2: Next-Auth v5 導入
  Day 3-4: PostgreSQL 移行
  Day 5:   環境変数整備

Week 2:
  Day 1:   Sentry + セキュリティヘッダー
  Day 2-3: Redis + レート制限
  Day 4-5: 負荷テスト + 最適化

Week 3:
  Day 1-2: バックアップ + 監視設定
  Day 3-4: 法的対応（GDPR等）
  Day 5:   最終チェック + ドキュメント
```

---

## 📚 参考リソース

- [Next.js Production Checklist](https://nextjs.org/docs/going-to-production)
- [Next-Auth.js Documentation](https://authjs.dev/)
- [Prisma Best Practices](https://www.prisma.io/docs/guides/performance-and-optimization)
- [Stripe Integration Guide](https://stripe.com/docs/payments/accept-a-payment)
- [OWASP Top 10](https://owasp.org/www-project-top-ten/)
- [Vercel Deployment Guide](https://vercel.com/docs/deployments/overview)

---

**レポート作成**: Claude Code
**最終更新**: 2025年10月16日
