import Link from 'next/link';

export default function Footer() {
  return (
    <footer className="mt-16 border-t border py-8">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm text-muted-foreground">
          <Link
            href="/terms"
            className="hover:text-foreground transition-colors"
          >
            利用規約
          </Link>
          <span className="text-muted-foreground">|</span>
          <Link
            href="/privacy"
            className="hover:text-foreground transition-colors"
          >
            プライバシーポリシー
          </Link>
          <span className="text-muted-foreground">|</span>
          <Link
            href="/legal"
            className="hover:text-foreground transition-colors"
          >
            特定商取引法に基づく表記
          </Link>
        </div>
        <div className="mt-4 text-center text-xs text-muted-foreground">
          © 2025 株式会社井上技研（Qualia運営）
        </div>
      </div>
    </footer>
  );
}
