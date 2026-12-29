"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent, type KeyboardEvent as ReactKeyboardEvent } from "react";
import { motion } from "framer-motion";
import { Eye, EyeOff, Loader2, X } from "lucide-react";
import { BrandMark } from "@/components/landing/brand-mark";
import { cn } from "@/lib/cn";
import {
  cleanName,
  DEMO_USER,
  findAccountName,
  nameFromEmail,
  saveAccount,
  validateCredentials,
  type AuthFieldErrors,
  type AuthMode,
  type SonoraUser,
} from "@/lib/session";

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function AuthModal({
  mode,
  onClose,
  onModeChange,
  onAuthenticated,
}: {
  mode: AuthMode;
  onClose: () => void;
  onModeChange: (mode: AuthMode) => void;
  onAuthenticated: (user: SonoraUser) => void;
}) {
  const [values, setValues] = useState({ name: "", email: "", password: "" });
  const [errors, setErrors] = useState<AuthFieldErrors>({});
  const [attempted, setAttempted] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [status, setStatus] = useState<"idle" | "submitting" | "demo">("idle");

  const dialogRef = useRef<HTMLDivElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);
  const timerRef = useRef<number | null>(null);
  const busy = status !== "idle";

  const isSignUp = mode === "signup";

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const focusTarget = isSignUp ? nameRef.current : emailRef.current;
    const frame = window.requestAnimationFrame(() => focusTarget?.focus());
    return () => {
      window.cancelAnimationFrame(frame);
      document.body.style.overflow = previousOverflow;
    };
  }, [isSignUp]);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  const updateField = (field: "name" | "email" | "password", value: string) => {
    const next = { ...values, [field]: value };
    setValues(next);
    if (attempted) setErrors(validateCredentials(mode, next));
  };

  const switchMode = (next: AuthMode) => {
    if (busy || next === mode) return;
    setErrors({});
    setAttempted(false);
    setShowPassword(false);
    onModeChange(next);
    window.requestAnimationFrame(() => {
      (next === "signup" ? nameRef.current : emailRef.current)?.focus();
    });
  };

  const finish = useCallback(
    (user: SonoraUser) => {
      saveAccount(user);
      onAuthenticated(user);
    },
    [onAuthenticated],
  );

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (busy) return;
    const nextErrors = validateCredentials(mode, values);
    setErrors(nextErrors);
    setAttempted(true);

    if (nextErrors.name) {
      nameRef.current?.focus();
      return;
    }
    if (nextErrors.email) {
      emailRef.current?.focus();
      return;
    }
    if (nextErrors.password) {
      passwordRef.current?.focus();
      return;
    }

    setStatus("submitting");
    const email = values.email.trim().toLowerCase();
    const name = isSignUp
      ? cleanName(values.name)
      : (findAccountName(email) ?? nameFromEmail(email));
    timerRef.current = window.setTimeout(() => finish({ name, email }), 600);
  };

  const handleDemo = () => {
    if (busy) return;
    setErrors({});
    setStatus("demo");
    timerRef.current = window.setTimeout(() => finish(DEMO_USER), 400);
  };

  const handleKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Escape") {
      event.stopPropagation();
      if (!busy) onClose();
      return;
    }
    if (event.key !== "Tab") return;
    const root = dialogRef.current;
    if (!root) return;
    const focusable = Array.from(root.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(
      (element) => element.offsetParent !== null,
    );
    if (focusable.length === 0) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    const active = document.activeElement;
    if (event.shiftKey && (active === first || !root.contains(active))) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && active === last) {
      event.preventDefault();
      first.focus();
    }
  };

  const inputClass = (invalid?: string) =>
    cn(
      "h-11 w-full rounded-xl border bg-white/[0.04] px-3.5 text-[14px] text-foreground outline-none transition placeholder:text-muted/60 focus:bg-white/[0.07]",
      invalid ? "border-crimson/70 focus:border-crimson" : "border-white/10 focus:border-white/30",
    );

  return (
    <motion.div
      className="fixed inset-0 z-[70] flex items-end justify-center p-4 sm:items-center"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      onKeyDown={handleKeyDown}
    >
      <button
        type="button"
        aria-label="Close dialog"
        tabIndex={-1}
        onClick={() => !busy && onClose()}
        className="absolute inset-0 cursor-default bg-black/70 backdrop-blur-md"
      />

      <motion.div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="auth-title"
        aria-describedby="auth-desc"
        initial={{ opacity: 0, y: 20, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 12, scale: 0.98 }}
        transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
        className="relative w-full max-w-[430px] overflow-hidden rounded-[28px] border border-white/[0.09] bg-[#0b0b12]/95 shadow-[0_40px_120px_-24px_rgba(0,0,0,1)] backdrop-blur-2xl"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 left-1/2 h-56 w-[120%] -translate-x-1/2 rounded-full bg-brand/25 blur-[80px]"
        />

        <div className="relative p-6 sm:p-7">
          <div className="flex items-start justify-between gap-4">
            <span className="flex size-10 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.05]">
              <BrandMark className="size-5 text-foreground" />
            </span>
            <button
              type="button"
              onClick={() => !busy && onClose()}
              aria-label="Close"
              className="flex size-9 items-center justify-center rounded-full border border-white/10 text-muted transition hover:border-white/25 hover:text-foreground"
            >
              <X className="size-4" aria-hidden="true" />
            </button>
          </div>

          <h2
            id="auth-title"
            className="mt-5 text-[26px] font-semibold leading-tight tracking-[-0.03em] text-foreground text-balance"
          >
            {isSignUp ? "Create your Sonora account" : "Welcome back"}
          </h2>
          <p id="auth-desc" className="mt-1.5 text-[13.5px] leading-relaxed text-muted text-pretty">
            {isSignUp
              ? "Join in a few seconds. Sonora keeps this demo account on this device."
              : "Log in to open the Sonora app. All your music, 7 MB of RAM."}
          </p>

          <div
            role="group"
            aria-label="Authentication mode"
            className="mt-5 grid grid-cols-2 gap-1 rounded-full border border-white/10 bg-white/[0.03] p-1"
          >
            {(["login", "signup"] as const).map((option) => (
              <button
                key={option}
                type="button"
                aria-pressed={mode === option}
                onClick={() => switchMode(option)}
                className={cn(
                  "rounded-full px-3 py-1.5 text-[13px] font-medium transition",
                  mode === option
                    ? "bg-white/[0.12] text-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]"
                    : "text-muted hover:text-foreground",
                )}
              >
                {option === "login" ? "Log In" : "Sign Up"}
              </button>
            ))}
          </div>

          <form noValidate onSubmit={handleSubmit} className="mt-5 flex flex-col gap-4">
            {isSignUp && (
              <div>
                <label
                  htmlFor="auth-name"
                  className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.16em] text-muted"
                >
                  Name
                </label>
                <input
                  ref={nameRef}
                  id="auth-name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  placeholder="Alex Rivera"
                  value={values.name}
                  disabled={busy}
                  onChange={(event) => updateField("name", event.target.value)}
                  aria-invalid={Boolean(errors.name)}
                  aria-describedby={errors.name ? "auth-name-error" : undefined}
                  className={inputClass(errors.name)}
                />
                {errors.name && (
                  <p id="auth-name-error" role="alert" className="mt-1.5 text-[12px] font-medium text-crimson">
                    {errors.name}
                  </p>
                )}
              </div>
            )}

            <div>
              <label
                htmlFor="auth-email"
                className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.16em] text-muted"
              >
                Email
              </label>
              <input
                ref={emailRef}
                id="auth-email"
                name="email"
                type="email"
                inputMode="email"
                autoComplete="email"
                placeholder="you@example.com"
                value={values.email}
                disabled={busy}
                onChange={(event) => updateField("email", event.target.value)}
                aria-invalid={Boolean(errors.email)}
                aria-describedby={errors.email ? "auth-email-error" : undefined}
                className={inputClass(errors.email)}
              />
              {errors.email && (
                <p id="auth-email-error" role="alert" className="mt-1.5 text-[12px] font-medium text-crimson">
                  {errors.email}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="auth-password"
                className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.16em] text-muted"
              >
                Password
              </label>
              <div className="relative">
                <input
                  ref={passwordRef}
                  id="auth-password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete={isSignUp ? "new-password" : "current-password"}
                  placeholder={isSignUp ? "At least 8 characters" : "Your password"}
                  value={values.password}
                  disabled={busy}
                  onChange={(event) => updateField("password", event.target.value)}
                  aria-invalid={Boolean(errors.password)}
                  aria-describedby={errors.password ? "auth-password-error" : undefined}
                  className={cn(inputClass(errors.password), "pr-11")}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((value) => !value)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  aria-pressed={showPassword}
                  className="absolute right-1.5 top-1/2 flex size-8 -translate-y-1/2 items-center justify-center rounded-lg text-muted transition hover:text-foreground"
                >
                  {showPassword ? (
                    <EyeOff className="size-4" aria-hidden="true" />
                  ) : (
                    <Eye className="size-4" aria-hidden="true" />
                  )}
                </button>
              </div>
              {errors.password && (
                <p id="auth-password-error" role="alert" className="mt-1.5 text-[12px] font-medium text-crimson">
                  {errors.password}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={busy}
              className="mt-1 flex h-11 items-center justify-center gap-2 rounded-full bg-foreground text-[14px] font-semibold text-background transition hover:bg-white disabled:cursor-wait disabled:opacity-80"
            >
              {status === "submitting" ? (
                <>
                  <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                  Opening Sonora…
                </>
              ) : isSignUp ? (
                "Create account"
              ) : (
                "Log In"
              )}
            </button>
          </form>

          <div className="mt-5 flex items-center gap-3" aria-hidden="true">
            <span className="h-px flex-1 bg-white/[0.08]" />
            <span className="text-[11px] font-medium uppercase tracking-[0.18em] text-muted">or</span>
            <span className="h-px flex-1 bg-white/[0.08]" />
          </div>

          <button
            type="button"
            onClick={handleDemo}
            disabled={busy}
            className="mt-4 flex h-11 w-full items-center justify-center gap-2 rounded-full border border-white/12 bg-white/[0.04] text-[13.5px] font-medium text-foreground transition hover:border-white/25 hover:bg-white/[0.08] disabled:cursor-wait disabled:opacity-80"
          >
            {status === "demo" ? (
              <>
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                Opening Sonora…
              </>
            ) : (
              "Continue as Demo User"
            )}
          </button>

          <p className="mt-4 text-center text-[11.5px] leading-relaxed text-muted">
            Demo authentication — your session is saved only in this browser.
          </p>
        </div>
      </motion.div>
    </motion.div>
  );
}
