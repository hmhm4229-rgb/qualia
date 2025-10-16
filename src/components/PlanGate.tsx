'use client';
import UpgradeButton from './UpgradeButton';

export default function PlanGate({ title, message }:{ title?:string; message?:string }) {
  return (
    <div className="dark:dark-card-default rounded border p-6 text-sm space-y-3">
      <div className="text-base font-semibold">{title ?? '有料機能です'}</div>
      <div className="text-gray-700 dark:text-gray-300">{message ?? 'Light/Pro でご利用いただけます。'}</div>
      <div className="flex gap-2">
        <UpgradeButton plan="light" />
        <UpgradeButton plan="pro" />
      </div>
    </div>
  );
}
