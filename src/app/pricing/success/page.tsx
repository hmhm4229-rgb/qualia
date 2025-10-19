'use client';

export default function PricingSuccessPage() {
  return (
    <main
      data-page="pricing-success"
      className="mx-auto max-w-screen-sm space-y-4 p-10 text-center"
    >
      <h1 className="text-xl font-semibold">We received your request</h1>
      <p className="text-sm text-muted-foreground">
        This is the simulator flow. Use the button below to mark the subscription as paid.
      </p>
      <form method="post" action="/api/stripe/webhook?simulate=1">
        <button
          className="rounded bg-green-600 px-4 py-2 text-foreground"
          type="submit"
          data-qa="btn-sim-activate"
        >
          Complete payment (simulated)
        </button>
      </form>
      <div>
        <a className="mt-4 inline-block rounded border px-4 py-2" href="/dashboard">
          Back to Dashboard
        </a>
      </div>
    </main>
  );
}
