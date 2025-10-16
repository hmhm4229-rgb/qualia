import { NextRequest } from 'next/server';
import { cookies } from 'next/headers';
import { getQualSlug, type QualSlug } from '@/config/qualifications';

/**
 * リクエストから資格コードを取得
 * 優先順位: URLクエリ > Cookie > デフォルト(otsu4)
 */
export async function getQualificationCode(req: NextRequest): Promise<QualSlug> {
  // URLクエリから取得
  const url = new URL(req.url);
  const qualParam = url.searchParams.get('qual');
  if (qualParam) {
    return getQualSlug(qualParam);
  }

  // Cookieから取得
  try {
    const cookieStore = await cookies();
    const qualCookie = cookieStore.get('qual')?.value;
    if (qualCookie) {
      return getQualSlug(qualCookie);
    }
  } catch {
    // Cookie読み取り失敗時は無視
  }

  // デフォルト
  return 'otsu4';
}

/**
 * 同期版（クッキーなし、クエリのみ）
 */
export function getQualificationCodeSync(req: NextRequest | Request): QualSlug {
  const url = new URL(req.url);
  const qualParam = url.searchParams.get('qual');
  return getQualSlug(qualParam);
}
