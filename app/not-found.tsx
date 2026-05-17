import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-20 text-center sm:px-6 lg:px-8">
      <p className="text-sm font-semibold uppercase tracking-wide text-primary">Not found</p>
      <h1 className="mt-3 text-4xl font-semibold tracking-normal">This product is outside the demo catalog.</h1>
      <p className="mt-4 text-muted-foreground">
        RISE uses a limited public/synthetic catalog for portfolio purposes.
      </p>
      <Link
        href="/"
        className="mt-8 inline-flex h-11 items-center rounded-md bg-primary px-4 text-sm font-semibold text-primary-foreground"
      >
        Back to search
      </Link>
    </div>
  );
}
