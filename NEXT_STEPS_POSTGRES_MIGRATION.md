# PostgreSQL 移行の次のステップ

**作成日**: 2025-10-19 03:25 (JST)
**現在の状態**: コード変更完了、実際の接続文字列の設定が必要

---

## ✅ 完了した項目

1. ✅ Vercel Dashboard で Postgres データベースを作成
2. ✅ `.env` に POSTGRES_PRISMA_URL のプレースホルダーを追加
3. ✅ `prisma/schema.prisma` を PostgreSQL に変更
4. ✅ `pg` パッケージをインストール
5. ✅ Prisma クライアントを再生成
6. ✅ `src/lib/auth.ts` で PrismaAdapter を再有効化
7. ✅ signIn イベントハンドラーの production チェックを削除

---

## 🔴 次に実行する必要がある手順

### ステップ 1: .env ファイルを更新（重要）

#### 1-1. Vercel Dashboard で接続文字列をコピー

1. Vercel Dashboard → Storage → Postgres データベースを開く
2. 「Connect」または「.env.local」タブをクリック
3. 以下の値をコピー:
   - `POSTGRES_PRISMA_URL`
   - `POSTGRES_URL_NON_POOLING`

#### 1-2. .env ファイルを編集

`c:\Users\PC_User\qualia\.env` を開き、6-7 行目の `xxxxx` を実際の値に置き換えます:

**現在の .env (Line 6-7)**:
```bash
POSTGRES_PRISMA_URL="postgres://default:xxxxx@xxxxx.postgres.vercel-storage.com:5432/verceldb?sslmode=require&pgbouncer=true"
POSTGRES_URL_NON_POOLING="postgres://default:xxxxx@xxxxx.postgres.vercel-storage.com:5432/verceldb?sslmode=require"
```

**更新後** (実際の値を使用):
```bash
POSTGRES_PRISMA_URL="postgres://default:実際のパスワード@実際のホスト.postgres.vercel-storage.com:5432/verceldb?sslmode=require&pgbouncer=true"
POSTGRES_URL_NON_POOLING="postgres://default:実際のパスワード@実際のホスト.postgres.vercel-storage.com:5432/verceldb?sslmode=require"
```

---

### ステップ 2: マイグレーションを実行

#### 2-1. 環境変数を設定してマイグレーションを実行

**Windows (PowerShell)**:
```powershell
# .env から POSTGRES_PRISMA_URL を読み込んでマイグレーション実行
$env:DATABASE_URL=(Get-Content .env | Select-String -Pattern '^POSTGRES_PRISMA_URL=' | ForEach-Object { $_ -replace 'POSTGRES_PRISMA_URL=', '' } | ForEach-Object { $_ -replace '"', '' }); npx prisma migrate dev --name init_postgres
```

**または、手動で設定**:
```powershell
# 実際の POSTGRES_PRISMA_URL の値をコピーして設定
$env:$1=<REDACTED>true"

# マイグレーション実行
npx prisma migrate dev --name init_postgres
```

**Mac/Linux**:
```bash
# .env から読み込み
export DATABASE_URL=$(grep POSTGRES_PRISMA_URL .env | cut -d '=' -f2 | tr -d '"')

# マイグレーション実行
npx prisma migrate dev --name init_postgres
```

#### 2-2. 期待される出力

```
Environment variables loaded from .env
Prisma schema loaded from prisma\schema.prisma
Datasource "db": PostgreSQL database "verceldb", schema "public" at "xxxxx.postgres.vercel-storage.com:5432"

Applying migration `20251019_init_postgres`

The following migration(s) have been created and applied from new schema changes:

migrations/
  └─ 20251019_init_postgres/
    └─ migration.sql

Your database is now in sync with your schema.

✔ Generated Prisma Client (v5.22.0) to .\node_modules\@prisma\client in 150ms
```

---

### ステップ 3: Vercel の Production 環境に DATABASE_URL を追加

#### 3-1. 環境変数を追加

**コマンド**:
```bash
# POSTGRES_PRISMA_URL の値を使用
printf "postgres://default:xxxxx@xxxxx.postgres.vercel-storage.com:5432/verceldb?sslmode=require&pgbouncer=true" | vercel env add DATABASE_URL production
```

**または、対話的に設定**:
```bash
vercel env add DATABASE_URL production
# プロンプトが表示されたら、POSTGRES_PRISMA_URL の値を貼り付け
```

#### 3-2. 確認

```bash
vercel env ls production | findstr "DATABASE_URL"
```

**期待される出力**:
```
 DATABASE_URL               Encrypted           Production          Just now
```

---

### ステップ 4: 変更をコミット

```bash
git add -A
git commit -m "feat(db): migrate from SQLite to PostgreSQL

Changes:
- Updated prisma/schema.prisma: provider = 'postgresql'
- Re-enabled PrismaAdapter in src/lib/auth.ts
- Removed production check in signIn event handler
- Added pg dependency for PostgreSQL client
- Updated .env with POSTGRES_PRISMA_URL placeholder

Migration:
- Created initial migration for PostgreSQL schema
- All tables migrated to Vercel Postgres

Impact:
- User data will be persisted to database
- Stable session management with PrismaAdapter
- Full NextAuth functionality enabled
- OAuth authentication now works with database persistence

🤖 Generated with [Claude Code](https://claude.com/claude-code)

Co-Authored-By: Claude <noreply@anthropic.com>"
```

---

### ステップ 5: デプロイ

```bash
vercel --prod
```

---

## 📝 実行するコマンドのまとめ

### Windows (PowerShell)

```powershell
# 1. .env を編集して POSTGRES_PRISMA_URL を実際の値に更新
# (手動で編集)

# 2. マイグレーション実行
$env:DATABASE_URL=(Get-Content .env | Select-String -Pattern '^POSTGRES_PRISMA_URL=' | ForEach-Object { $_ -replace 'POSTGRES_PRISMA_URL=', '' } | ForEach-Object { $_ -replace '"', '' }); npx prisma migrate dev --name init_postgres

# 3. Vercel に環境変数を追加
vercel env add DATABASE_URL production
# （プロンプトで POSTGRES_PRISMA_URL の値を貼り付け）

# 4. コミット
git add -A
git commit -m "feat(db): migrate from SQLite to PostgreSQL"

# 5. デプロイ
vercel --prod
```

### Mac/Linux

```bash
# 1. .env を編集して POSTGRES_PRISMA_URL を実際の値に更新
# (手動で編集)

# 2. マイグレーション実行
export DATABASE_URL=$(grep POSTGRES_PRISMA_URL .env | cut -d '=' -f2 | tr -d '"')
npx prisma migrate dev --name init_postgres

# 3. Vercel に環境変数を追加
vercel env add DATABASE_URL production
# （プロンプトで POSTGRES_PRISMA_URL の値を貼り付け）

# 4. コミット
git add -A
git commit -m "feat(db): migrate from SQLite to PostgreSQL"

# 5. デプロイ
vercel --prod
```

---

## ✅ チェックリスト

### 前準備
- [x] Vercel Dashboard で Postgres データベースを作成
- [x] `prisma/schema.prisma` を PostgreSQL に変更
- [x] `pg` パッケージをインストール
- [x] Prisma クライアントを再生成
- [x] PrismaAdapter を再有効化

### 実行が必要
- [ ] .env ファイルを実際の POSTGRES_PRISMA_URL に更新
- [ ] マイグレーションを実行 (`npx prisma migrate dev`)
- [ ] Vercel に DATABASE_URL を追加 (`vercel env add`)
- [ ] 変更をコミット (`git commit`)
- [ ] Vercel にデプロイ (`vercel --prod`)

### 動作確認
- [ ] 本番環境で Google ログインが成功
- [ ] 本番環境で LINE ログインが成功
- [ ] ダッシュボードにリダイレクトされる
- [ ] Vercel Dashboard → Postgres → Data で User テーブルにデータが保存されている
- [ ] ログアウト後も再ログインでデータが保持される

---

## 🔍 トラブルシューティング

### エラー: "Can't reach database server"

**原因**: POSTGRES_PRISMA_URL が正しく設定されていない

**解決**:
1. Vercel Dashboard で正しい接続文字列をコピー
2. `.env` の POSTGRES_PRISMA_URL を更新
3. 再度マイグレーションを実行

### エラー: "P2010: Raw query failed. Code: `08P01`"

**原因**: pgbouncer パラメータの問題

**解決**:
- `POSTGRES_URL_NON_POOLING` を使用してマイグレーション
```powershell
$env:DATABASE_URL=(Get-Content .env | Select-String -Pattern '^POSTGRES_URL_NON_POOLING=' | ForEach-Object { $_ -replace 'POSTGRES_URL_NON_POOLING=', '' } | ForEach-Object { $_ -replace '"', '' }); npx prisma migrate dev --name init_postgres
```

### マイグレーション後、開発環境で動作しない

**原因**: DATABASE_URL が PostgreSQL を指している

**解決**:
- 開発環境では SQLite を使用したい場合、`.env` の DATABASE_URL を維持
- PostgreSQL を使用したい場合、`DATABASE_URL` を `POSTGRES_PRISMA_URL` に変更

**推奨**: 開発環境は SQLite、本番環境は PostgreSQL
```bash
# .env (開発環境)
DATABASE_URL="file:./prisma/dev.db"
POSTGRES_PRISMA_URL="postgres://..." # 本番環境で使用
```

---

## 📊 現在の状態

### ファイルの変更状況

```
modified:   .env
modified:   prisma/schema.prisma
modified:   src/lib/auth.ts
modified:   package.json
modified:   package-lock.json
```

### Git ステータス

```bash
git status
```

**期待される出力**:
```
On branch main
Changes not staged for commit:
  modified:   .env
  modified:   package-lock.json
  modified:   package.json
  modified:   prisma/schema.prisma
  modified:   src/lib/auth.ts
```

---

**作成日**: 2025-10-19 03:25 (JST)
**最終更新**: 2025-10-19 03:25 (JST)

**次のアクション**:
1. `.env` ファイルを実際の POSTGRES_PRISMA_URL に更新
2. マイグレーションを実行
3. Vercel に環境変数を追加
4. デプロイ
