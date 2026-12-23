"use client";

import { CalendarPlus, Eye, EyeOff, Ticket } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState, type FormEvent, type ReactNode } from "react";
import { AuthSplitShell } from "@/components/auth/auth-split-shell";
import { GoogleSignInButton } from "@/components/auth/google-signin-button";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getApiErrorMessage, getApiFieldErrors } from "@/lib/apiError";
import { cn } from "@/lib/cn";
import { getDashboardPath } from "@/lib/routes";
import { registerSchema, type RegisterFormValues } from "@/schemas/auth.schema";
import { useRegisterMutation } from "@/store/api/authApi";

function RegisterFormContent(): ReactNode {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialRole =
    searchParams.get("role") === "ORGANIZER" ? "ORGANIZER" : "ATTENDEE";

  const [values, setValues] = useState<RegisterFormValues>({
    name: "",
    email: "",
    password: "",
    role: initialRole,
  });
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);

  const [registerUser, { isLoading }] = useRegisterMutation();

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    setFormError(null);

    const parsed = registerSchema.safeParse(values);
    if (!parsed.success) {
      const nextErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path.join(".");
        if (key && !nextErrors[key]) {
          nextErrors[key] = issue.message;
        }
      }
      setFieldErrors(nextErrors);
      return;
    }

    setFieldErrors({});

    try {
      const response = await registerUser(parsed.data).unwrap();
      router.push(getDashboardPath(response.data.user.role));
    } catch (err) {
      const serverFields = getApiFieldErrors(err);
      if (Object.keys(serverFields).length > 0) {
        setFieldErrors(serverFields);
      }
      setFormError(getApiErrorMessage(err, "Unable to create account."));
    }
  }

  return (
    <AuthSplitShell
      title="Create your account"
      subtitle="Book tickets as an attendee or publish events as an organizer."
    >
      <GoogleSignInButton
        mode="signup"
        onSuccess={(user) => {
          router.push(getDashboardPath(user.role));
        }}
        onError={(message) => setFormError(message)}
      />

      <form onSubmit={handleSubmit} noValidate className="mt-4 space-y-4">
        {formError ? (
          <div
            role="alert"
            className="rounded-md border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-800"
          >
            {formError}
          </div>
        ) : null}

        <fieldset className="space-y-1.5">
          <legend className="text-sm font-medium text-ink-primary">
            I want to join as
          </legend>
          <div className="grid grid-cols-2 gap-1 rounded-lg border border-border-default bg-subtle p-1">
            <button
              type="button"
              onClick={() => setValues((prev) => ({ ...prev, role: "ATTENDEE" }))}
              aria-pressed={values.role === "ATTENDEE"}
              className={cn(
                "inline-flex items-center justify-center gap-1.5 rounded-md py-2 text-sm font-medium transition-all duration-150 cursor-pointer",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-1",
                values.role === "ATTENDEE"
                  ? "bg-surface text-ink-primary shadow-xs"
                  : "text-ink-secondary hover:text-ink-primary"
              )}
            >
              <Ticket className="h-4 w-4 text-accent" aria-hidden="true" />
              Attendee
            </button>

            <button
              type="button"
              onClick={() =>
                setValues((prev) => ({ ...prev, role: "ORGANIZER" }))
              }
              aria-pressed={values.role === "ORGANIZER"}
              className={cn(
                "inline-flex items-center justify-center gap-1.5 rounded-md py-2 text-sm font-medium transition-all duration-150 cursor-pointer",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-1",
                values.role === "ORGANIZER"
                  ? "bg-surface text-ink-primary shadow-xs"
                  : "text-ink-secondary hover:text-ink-primary"
              )}
            >
              <CalendarPlus className="h-4 w-4 text-accent" aria-hidden="true" />
              Organizer
            </button>
          </div>
          <p className="text-xs text-ink-muted">
            {values.role === "ATTENDEE"
              ? "Browse events, book seats, and view ticket receipts."
              : "Publish events, manage seat capacity, and check in attendees."}
          </p>
        </fieldset>

        <div className="space-y-1.5">
          <Label htmlFor="register-name">Full name</Label>
          <Input
            id="register-name"
            name="name"
            type="text"
            autoComplete="name"
            enterKeyHint="next"
            required
            value={values.name}
            onChange={(e) =>
              setValues((prev) => ({ ...prev, name: e.target.value }))
            }
            aria-invalid={Boolean(fieldErrors.name)}
            aria-describedby={fieldErrors.name ? "register-name-error" : undefined}
            placeholder="Rohan Ahmed"
          />
          {fieldErrors.name ? (
            <p id="register-name-error" className="text-xs text-red-700">
              {fieldErrors.name}
            </p>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="register-email">Email address</Label>
          <Input
            id="register-email"
            name="email"
            type="email"
            autoComplete="username"
            spellCheck={false}
            enterKeyHint="next"
            required
            value={values.email}
            onChange={(e) =>
              setValues((prev) => ({ ...prev, email: e.target.value }))
            }
            aria-invalid={Boolean(fieldErrors.email)}
            aria-describedby={
              fieldErrors.email ? "register-email-error" : undefined
            }
            placeholder="you@example.com"
          />
          {fieldErrors.email ? (
            <p id="register-email-error" className="text-xs text-red-700">
              {fieldErrors.email}
            </p>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="register-password">Password</Label>
          <div className="relative">
            <Input
              id="register-password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              enterKeyHint="done"
              required
              value={values.password}
              onChange={(e) =>
                setValues((prev) => ({ ...prev, password: e.target.value }))
              }
              aria-invalid={Boolean(fieldErrors.password)}
              aria-describedby={
                fieldErrors.password ? "register-password-error" : undefined
              }
              className="pr-10"
              placeholder="At least 8 characters"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute inset-y-0 right-0 flex w-10 items-center justify-center text-ink-muted hover:text-ink-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-r-md cursor-pointer"
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Eye className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          </div>
          {fieldErrors.password ? (
            <p id="register-password-error" className="text-xs text-red-700">
              {fieldErrors.password}
            </p>
          ) : null}
        </div>

        <Button
          type="submit"
          size="lg"
          disabled={isLoading}
          className="w-full"
        >
          {isLoading ? "Creating account..." : "Create account"}
        </Button>

        <p className="pt-2 text-center text-sm text-ink-secondary">
          Already have an account?{" "}
          <Link
            href="/login"
            className="font-medium text-accent hover:text-accent-hover underline-offset-4 hover:underline"
          >
            Sign in
          </Link>
        </p>
      </form>
    </AuthSplitShell>
  );
}

export default function RegisterPage(): ReactNode {
  return (
    <Suspense fallback={null}>
      <RegisterFormContent />
    </Suspense>
  );
}
