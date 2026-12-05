import Link from "next/link";

export default function NotFound() {
  return (
    <section className="mx-auto flex min-h-[70vh] max-w-xl flex-col items-center justify-center px-5 text-center">
      <p className="font-mono text-sm text-accent">404</p>
      <h1 className="t-h2 mt-3">This route isn&apos;t in the architecture.</h1>
      <p className="t-lead mt-4">The page you&apos;re looking for doesn&apos;t exist or has moved.</p>
      <Link href="/" className="mt-8 rounded-full bg-fg px-5 py-2.5 text-sm font-medium text-bg">
        Back home
      </Link>
    </section>
  );
}
