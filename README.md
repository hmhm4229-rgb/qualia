# Qualia - 資格試験学習アプリ

危険物乙4をはじめとする資格試験の学習を支援するNext.jsアプリケーションです。

## 主な機能

- **ドリル機能**: アダプティブ学習による問題演習
- **模擬試験**: 本番形式の試験シミュレーション
- **AI解説 (PRO版)**: GPT-4を使った詳細な解説生成
- **学習履歴**: 進捗管理と弱点分析
- **サブスクリプション**: Free/Light/PROの3プラン

## Getting Started

### 1. 環境設定

`.env`ファイルを作成し、以下の環境変数を設定してください：

```bash
DATABASE_URL="file:./prisma/dev.db"
FREE_DAILY_LIMIT=10
LIGHT_DAILY_LIMIT=100

# PRO版AI解説機能に必要（オプション）
OPENAI_API_KEY=your-openai-api-key-here
```

OpenAI APIキーは[こちら](https://platform.openai.com/api-keys)から取得できます。

### 2. データベースのセットアップ

```bash
npx prisma generate
npx prisma db push
```

### 3. 開発サーバーの起動

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
# Deploy 20251017-005752
