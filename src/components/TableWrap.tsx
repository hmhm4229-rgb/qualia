export default function TableWrap({ children }: { children: React.ReactNode }) {
  return (
    <div className="overflow-x-auto -mx-3 sm:mx-0">
      <div className="min-w-[640px] sm:min-w-0">{children}</div>
    </div>
  );
}
