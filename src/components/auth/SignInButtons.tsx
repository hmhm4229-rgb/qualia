// src/components/auth/SignInButtons.tsx
type Props = { callbackUrl?: string };

// Google公式配色の "G" アイコン（インラインSVG）
function GoogleG() {
  return (
    <svg viewBox="0 0 533.5 544.3" width="20" height="20" aria-hidden="true">
      <path fill="#4285F4" d="M533.5 278.4c0-17.4-1.5-34.1-4.3-50.4H272v95.3h147.3c-6.4 34.5-25.4 63.8-54.1 83.3l87.4 67.8c51.1-47.1 80.9-116.5 80.9-195.9z"/>
      <path fill="#34A853" d="M272 544.3c73.4 0 135-24.3 180-66l-87.4-67.8c-24.2 16.3-55.1 26.2-92.6 26.2-71 0-131.2-47.9-152.8-112.1H31.4v70.4c44.8 89.7 137 149.3 240.6 149.3z"/>
      <path fill="#FBBC05" d="M119.2 324.6c-5.7-16.9-9-34.9-9-53.6s3.3-36.7 9-53.6V146.9H31.4C11.4 186.9 0 235.2 0 285.7s11.4 98.8 31.4 138.8l87.8-69.9z"/>
      <path fill="#EA4335" d="M272 107.7c39.8 0 75.7 13.7 104 40.6l78-78.1C406.9 24.2 345.3 0 272 0 168.4 0 76.2 59.6 31.4 149.3l87.8 70c21.6-64.2 81.8-111.6 152.8-111.6z"/>
    </svg>
  );
}

// LINE公式アイコン（インラインSVG）
function LineIcon() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="white" aria-hidden="true">
      <path d="M19.365 9.863c.349 0 .63.285.63.631 0 .345-.281.63-.63.63H17.61v1.125h1.755c.349 0 .63.283.63.63 0 .344-.281.629-.63.629h-2.386c-.345 0-.627-.285-.627-.629V8.108c0-.345.282-.63.63-.63h2.386c.346 0 .627.285.627.63 0 .349-.281.63-.63.63H17.61v1.125h1.755zm-3.855 3.016c0 .27-.174.51-.432.596-.064.021-.133.031-.199.031-.211 0-.391-.09-.51-.25l-2.443-3.317v2.94c0 .344-.279.629-.631.629-.346 0-.626-.285-.626-.629V8.108c0-.27.173-.51.43-.595.06-.023.136-.033.194-.033.195 0 .375.104.495.254l2.462 3.33V8.108c0-.345.282-.63.63-.63.345 0 .63.285.63.63v4.771zm-5.741 0c0 .344-.282.629-.631.629-.345 0-.627-.285-.627-.629V8.108c0-.345.282-.63.63-.63.346 0 .628.285.628.63v4.771zm-2.466.629H4.917c-.345 0-.63-.285-.63-.629V8.108c0-.345.285-.63.63-.63.348 0 .63.285.63.63v4.141h1.756c.348 0 .629.283.629.63 0 .344-.282.629-.629.629M24 10.314C24 4.943 18.615.572 12 .572S0 4.943 0 10.314c0 4.811 4.27 8.842 10.035 9.608.391.082.923.258 1.058.59.12.301.079.766.038 1.08l-.164 1.02c-.045.301-.24 1.186 1.049.645 1.291-.539 6.916-4.078 9.436-6.975C23.176 14.393 24 12.458 24 10.314"/>
    </svg>
  );
}

export default function SignInButtons({ callbackUrl = "/dashboard" }: Props) {
  // callbackUrl を URL エンコード
  const encodedCallback = encodeURIComponent(callbackUrl);

  // 共通スタイル（スマホでタップしやすい大きめサイズ: 高さ48px、テキスト大きめ）
  const linkStyle =
    "relative inline-flex w-full items-center justify-center rounded-xl px-6 text-base font-semibold " +
    "h-12 sm:h-14 transition-all no-underline shadow-md hover:shadow-lg active:scale-[0.98]";

  return (
    <div className="flex flex-col items-center w-full space-y-3">
      {/* Google：GET の直リンク（CSRF不要） */}
      <a
        href={`/api/auth/signin/google?callbackUrl=${encodedCallback}`}
        className={`${linkStyle} border border-zinc-300 bg-white text-zinc-900 hover:bg-zinc-50 focus:outline-none focus:ring-4 focus:ring-blue-500/50`}
        aria-label="Googleアカウントでサインイン"
      >
        <span className="absolute left-5 inline-flex pointer-events-none">
          <GoogleG />
        </span>
        <span className="leading-none sm:text-lg">Googleでサインイン</span>
      </a>

      {/* LINE：GET の直リンク（CSRF不要） */}
      <a
        href={`/api/auth/signin/line?callbackUrl=${encodedCallback}`}
        className={`${linkStyle} border border-[#06C755] bg-[#06C755] text-white hover:bg-[#05B04D] focus:outline-none focus:ring-4 focus:ring-[#06C755]/50`}
        aria-label="LINEアカウントでサインイン"
      >
        <span className="absolute left-5 inline-flex pointer-events-none">
          <LineIcon />
        </span>
        <span className="leading-none sm:text-lg">LINEでサインイン</span>
      </a>
    </div>
  );
}
