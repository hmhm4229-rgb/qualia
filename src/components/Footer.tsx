import Link from 'next/link';

export default function Footer() {
  return (
    <footer className="mt-16 border-t border-gray-200 dark:border-gray-800 py-8">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm text-gray-600 dark:text-gray-400">
          <Link
            href="/terms"
            className="hover:text-gray-900 dark:hover:text-gray-100 transition-colors"
          >
            利用規約
          </Link>
          <span className="text-gray-300 dark:text-gray-700">|</span>
          <Link
            href="/privacy"
            className="hover:text-gray-900 dark:hover:text-gray-100 transition-colors"
          >
            プライバシーポリシー
          </Link>
          <span className="text-gray-300 dark:text-gray-700">|</span>
          <Link
            href="/legal"
            className="hover:text-gray-900 dark:hover:text-gray-100 transition-colors"
          >
            特定商取引法に基づく表記
          </Link>
        </div>
        <div className="mt-4 text-center text-xs text-gray-500 dark:text-gray-500">
          © 2025 株式会社井上技研（Qualia運営）
        </div>
      </div>
    </footer>
  );
}
