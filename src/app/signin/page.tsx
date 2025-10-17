'use client';

import * as React from 'react';
import { signIn, useSession } from 'next-auth/react';
import { useSearchParams } from 'next/navigation';

export default function SignInPage() {
  const { data: session } = useSession();
  const searchParams = useSearchParams();
  const error = searchParams.get('error');
  const callbackUrl = searchParams.get('callbackUrl');

  const goGoogle = React.useCallback(async () => {
    console.log('click: google');
    console.log('Calling signIn...');
    try {
      const result = await signIn('google', { callbackUrl: '/dashboard', redirect: true });
      console.log('signIn result:', result);
    } catch (err) {
      console.error('signIn error:', err);
    }
  }, []);

  const goLine = React.useCallback(async () => {
    console.log('click: line');
    console.log('Calling signIn...');
    try {
      const result = await signIn('line', { callbackUrl: '/dashboard', redirect: true });
      console.log('signIn result:', result);
    } catch (err) {
      console.error('signIn error:', err);
    }
  }, []);

  return (
    <main style={{maxWidth:600,margin:'80px auto',display:'grid',gap:12,padding:20}}>
      <h1>Sign in</h1>

      {error && (
        <div style={{padding:12,background:'#fee',border:'1px solid #fcc',borderRadius:8}}>
          <strong>Error:</strong> {error}
          {error === 'google' && <p>Google OAuth configuration error. Check GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET.</p>}
          {error === 'line' && <p>LINE OAuth configuration error. Check LINE_CLIENT_ID and LINE_CLIENT_SECRET.</p>}
        </div>
      )}

      {callbackUrl && (
        <div style={{padding:12,background:'#eff',border:'1px solid #cee',borderRadius:8,fontSize:'12px'}}>
          Callback URL: {callbackUrl}
        </div>
      )}

      {session && (
        <div style={{padding:12,background:'#efe',border:'1px solid #cec',borderRadius:8}}>
          Already signed in as: {session.user?.email}
        </div>
      )}

      <a
        href="/api/auth/signin/google?callbackUrl=/dashboard"
        style={{display:'block',padding:'12px 16px',border:'1px solid #ccc',borderRadius:8,textAlign:'center',background:'#fff'}}
      >
        Googleでサインイン（直リンク）
      </a>
      <button
        type="button"
        onClick={goGoogle}
        style={{padding:'12px 16px',borderRadius:8,border:'1px solid #999',background:'#f9f9f9',cursor:'pointer'}}
      >
        Googleでサインイン（JS）
      </button>

      <a
        href="/api/auth/signin/line?callbackUrl=/dashboard"
        style={{display:'block',padding:'12px 16px',border:'1px solid #ccc',borderRadius:8,textAlign:'center',background:'#fff'}}
      >
        LINEでサインイン（直リンク）
      </a>
      <button
        type="button"
        onClick={goLine}
        style={{padding:'12px 16px',borderRadius:8,border:'1px solid #999',background:'#f9f9f9',cursor:'pointer'}}
      >
        LINEでサインイン（JS）
      </button>
    </main>
  );
}
