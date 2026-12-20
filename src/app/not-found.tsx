import Link from "next/link";
export default function NotFound() {
  return <main className="wrap grid min-h-dvh content-center justify-items-start"><h1 className="text-4xl">This page isn&apos;t here.</h1><p className="mt-3 text-lg">It may have moved when the site was rebuilt.</p><Link href="/" className="btn-main mt-8">Go to the home page</Link></main>;
}
