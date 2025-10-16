"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { signIn, useSession } from "next-auth/react";

export default function LoginPage() {
  const router = useRouter();
  const { status } = useSession();
  const [email, setEmail] = useState("demo@example.com");
  const [password, setPassword] = useState("demo");
  const [error, setError] = useState<string | null>(null);
  const [from, setFrom] = useState<string>("/dashboard");

  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      setFrom(params.get("from") || "/dashboard");
    }
  }, []);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const res = await signIn("credentials", {
      email,
      password,
      redirect: false,
      callbackUrl: from,
    });
    if (!res?.ok) {
      setError("Invalid credentials");
      return;
    }
    router.replace(from);
  };

  if (status === "authenticated") {
    router.replace(from);
  }

  return (
    <main data-page="login" className="mx-auto max-w-sm p-6 space-y-4">
      <h1 className="text-xl font-semibold">Login</h1>
      <p className="text-sm text-gray-600">Use demo@example.com / demo to continue.</p>
      <form className="space-y-3" onSubmit={handleSubmit}>
        <div className="space-y-1">
          <label className="text-sm font-medium" htmlFor="login-email">
            Email
          </label>
          <input
            id="login-email"
            type="email"
            data-qa="login-email"
            className="w-full rounded border px-3 py-2"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>
        <div className="space-y-1">
          <label className="text-sm font-medium" htmlFor="login-password">
            Password
          </label>
          <input
            id="login-password"
            type="password"
            data-qa="login-password"
            className="w-full rounded border px-3 py-2"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>
        {error ? <p className="text-sm text-red-600">{error}</p> : null}
        <button
          type="submit"
          data-qa="login-submit"
          className="inline-flex rounded bg-indigo-600 px-4 py-2 text-sm font-medium text-white"
        >
          Sign in
        </button>
      </form>
    </main>
  );
}
