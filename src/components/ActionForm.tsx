"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import type { ActionResult } from "@/lib/types";

/**
 * Form that runs a server action and surfaces the returned result inline.
 * Children provide the inputs; this component renders the submit button.
 */
export function ActionForm({
  action,
  children,
  submitLabel,
  submitVariant = "primary",
  className = "",
  buttonClassName = "",
  onSuccessRedirect,
  confirmMessage,
}: {
  action: (formData: FormData) => Promise<ActionResult>;
  children?: React.ReactNode;
  submitLabel: string;
  submitVariant?: "primary" | "outline" | "danger" | "clay" | "ghost";
  className?: string;
  buttonClassName?: string;
  onSuccessRedirect?: string;
  confirmMessage?: string;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  const variantClass = {
    primary: "btn-primary",
    outline: "btn-outline",
    danger: "btn-danger",
    clay: "btn-clay",
    ghost: "btn-ghost",
  }[submitVariant];

  return (
    <form
      className={className}
      onSubmit={(event) => {
        event.preventDefault();
        const form = event.currentTarget;
        if (confirmMessage && !window.confirm(confirmMessage)) return;
        const data = new FormData(form);
        startTransition(async () => {
          const result = await action(data);
          setFeedback(
            result.ok
              ? { ok: true, text: result.message ?? "Done." }
              : { ok: false, text: result.error },
          );
          if (result.ok) {
            form.reset();
            router.refresh();
            if (onSuccessRedirect) router.push(onSuccessRedirect);
          }
        });
      }}
    >
      {children}
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <button type="submit" className={`${variantClass} ${buttonClassName}`} disabled={pending}>
          {pending ? (
            <>
              <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-current border-t-transparent" />
              Working…
            </>
          ) : (
            submitLabel
          )}
        </button>
        {feedback ? (
          <p
            className={`text-xs font-medium ${
              feedback.ok ? "text-forest-600" : "text-red-700"
            }`}
            role="status"
          >
            {feedback.text}
          </p>
        ) : null}
      </div>
    </form>
  );
}
