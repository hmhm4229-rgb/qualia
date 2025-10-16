type Props = { title: string; action?: React.ReactNode; sub?: string };

export default function SectionHeader({ title, action, sub }: Props) {
  return (
    <div className="q-section">
      <div>
        <div className="q-title">{title}</div>
        {sub && <div className="q-subtle">{sub}</div>}
      </div>
      {action}
    </div>
  );
}
