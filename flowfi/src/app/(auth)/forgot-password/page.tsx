import Link from "next/link";

export default function ForgotPasswordPage() {
  return (
    <div className="w-full max-w-md">
      <div className="rounded-2xl border border-border bg-card p-5 shadow-lg sm:p-8">
        <div className="mb-6 text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-primary">
            <span className="text-2xl font-bold text-primary-foreground">F</span>
          </div>
          <h1 className="text-2xl font-bold">Reset your password</h1>
        </div>

        <p className="text-sm text-muted-foreground">
          Password reset by email is not available yet. For now, contact{" "}
          <a
            href="mailto:hello@flowfi.id?subject=Password%20reset%20request"
            className="font-medium text-primary hover:underline"
          >
            hello@flowfi.id
          </a>{" "}
          and we will help you regain access.
        </p>

        <Link
          href="/login"
          className="mt-6 block w-full rounded-lg bg-primary py-2.5 text-center text-sm font-medium text-primary-foreground hover:bg-primary/90"
        >
          Back to sign in
        </Link>
      </div>
    </div>
  );
}
