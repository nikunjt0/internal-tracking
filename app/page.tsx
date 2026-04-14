import Link from "next/link";

export default function Home() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center bg-zinc-50 px-6 py-24">
      <div className="w-full max-w-xl rounded-2xl border border-zinc-200 bg-white p-10 shadow-sm">
        <h1 className="text-3xl font-semibold tracking-tight text-zinc-900">
          Internal Tracking
        </h1>
        <p className="mt-3 text-zinc-600">
          A team calendar and to-do board for tracking daily progress and next steps.
        </p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Link
            href="/signin"
            className="flex h-11 flex-1 items-center justify-center rounded-full bg-zinc-900 px-5 text-sm font-medium text-white hover:bg-zinc-800"
          >
            Sign in
          </Link>
          <Link
            href="/signup"
            className="flex h-11 flex-1 items-center justify-center rounded-full border border-zinc-300 px-5 text-sm font-medium text-zinc-900 hover:bg-zinc-100"
          >
            Create an organization
          </Link>
        </div>
        <p className="mt-6 text-xs text-zinc-500">
          Team members joining an existing organization should use the invite
          link from their admin.
        </p>
      </div>
    </div>
  );
}
