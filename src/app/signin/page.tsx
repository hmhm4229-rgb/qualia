'use client';

import * as React from 'react';
import { signIn } from 'next-auth/react'; // v4 は /react から

export default function SignInPage() {
  const goGoogle = React.useCallback(() => {
    console.log('click: google');
    // 失敗してもハードリダイレクトにフォールバック
    void signIn('google', { callbackUrl: '/dashboard', redirect: true });
  }, []);

  const goLine = React.useCallback(() => {
    console.log('click: line');
    void signIn('line', { callbackUrl: '/dashboard', redirect: true });
  }, []);

  return (
    <main style={{maxWidth:480,margin:'80px auto',display:'grid',gap:12}}>
      <h1>Sign in</h1>

      {/* JS不調でも確実に飛ぶ保険（左）＋ onClick（右） */}
      <a
        href="/api/auth/signin/google?callbackUrl=/dashboard"
        style={{display:'block',padding:'12px 16px',border:'1px solid #ccc',borderRadius:8,textAlign:'center'}}
      >
        Googleでサインイン（直リンク）
      </a>
      <button
        type="button"
        onClick={goGoogle}
        style={{padding:'12px 16px',borderRadius:8,border:'1px solid #999'}}
      >
        Googleでサインイン（JS）
      </button>

      <a
        href="/api/auth/signin/line?callbackUrl=/dashboard"
        style={{display:'block',padding:'12px 16px',border:'1px solid #ccc',borderRadius:8,textAlign:'center'}}
      >
        LINEでサインイン（直リンク）
      </a>
      <button
        type="button"
        onClick={goLine}
        style={{padding:'12px 16px',borderRadius:8,border:'1px solid #999'}}
      >
        LINEでサインイン（JS）
      </button>
    </main>
  );
}
