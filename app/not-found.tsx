import Link from "next/link";
import { Laptop, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/Button";

export default function NotFoundPage() {
  return (
    <div className="mx-auto flex min-h-[65vh] max-w-2xl flex-col items-center justify-center px-4 py-16 text-center">
      <div className="mb-5 flex h-20 w-20 items-center justify-center rounded-3xl bg-pastel-lavender text-primary shadow-soft">
        <Laptop className="h-10 w-10" />
      </div>
      <span className="rounded-full bg-pastel-peach px-3 py-1 text-xs font-bold text-[#111111]">
        404 · Page Not Found
      </span>
      <h1 className="mt-4 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
        Looks like this setup cable unplugged.
      </h1>
      <p className="mt-2 max-w-md text-sm text-muted">
        The page or product you&apos;re looking for may have moved, been hidden,
        or no longer exists.
      </p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <Link href="/">
          <Button>
            <ArrowLeft className="h-4 w-4" />
            Back to Home
          </Button>
        </Link>
        <Link href="/shop">
          <Button variant="outline">Browse Shop</Button>
        </Link>
      </div>
    </div>
  );
}

