import Link from "next/link";

type Props = { searchParams?: Promise<{ plan?: string }> };

export default async function SuccessPage({ searchParams }: Props) {
  const params = await searchParams;
  const plan = (params?.plan || "").toLowerCase();
  return (
    <main
      data-page="checkout-success"
      data-plan={plan}
      className="mx-auto max-w-screen-md p-6"
    >
      <h1 className="text-xl font-semibold">決済が完亁E��ました</h1>
      <p className="mt-2">
        ご利用プラン: <strong>{plan || "-"}</strong>
      </p>
      <Link
        href="/"
        className="mt-4 inline-flex rounded bg-primary px-3 py-2 text-primary-foreground"
      >
        ダチE��ュボ�Eドへ
      </Link>
    </main>
  );
}


