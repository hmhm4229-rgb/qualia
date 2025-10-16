export type PlanCode = 'free'|'light'|'pro';

export const PLANS: Record<PlanCode, { name:string; priceJpy:number; badge?:string; features:string[] }> = {
  free: {
    name: 'Free',
    priceJpy: 0,
    features: ['1日10問まで', '基本ドリル', '学習履歴（直近のみ）']
  },
  light: {
    name: 'Light',
    priceJpy: 980,
    badge: '人気',
    features: ['1日の上限拡大', '模試・解析レポート', 'CSVエクスポート']
  },
  pro: {
    name: 'Pro',
    priceJpy: 1480,
    features: ['上限なし', 'AI解説ドラフト優先', '高度な解析・管理機能']
  }
};
