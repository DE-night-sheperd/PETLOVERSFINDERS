"use client";

import { ActionForm } from "@/components/ActionForm";
import { sendMessageAction } from "@/lib/actions";
import { formatDateTime, initials } from "@/lib/format";
import type { SafeMessage } from "@/lib/queries";

/**
 * Thread is fed with pre-filtered, contact-free messages so that no personal
 * data about the other party ever reaches the browser payload.
 */
export function MessageThread({
  applicationId,
  viewerRole,
  canReply,
  messages,
}: {
  applicationId: number;
  viewerRole: "admin" | "rehomer" | "adopter";
  canReply: boolean;
  messages: SafeMessage[];
}) {
  return (
    <div className="space-y-4">
      <div className="space-y-3">
        {messages.length === 0 ? (
          <p className="rounded-xl border border-dashed border-cream-300 bg-cream-50 px-4 py-6 text-center text-sm text-forest-900/60">
            No messages yet. PLF posts every update on this case here.
          </p>
        ) : null}

        {messages.map((message) => {
          const mine = message.senderRole === viewerRole;
          const who = message.isSystem
            ? "PLF system"
            : message.senderName
              ? `${message.senderName} (${message.senderRole})`
              : "PLF admin";
          return (
            <div key={message.id} className={`flex ${mine ? "justify-end" : "justify-start"}`}>
              <div
                className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm ${
                  mine
                    ? "rounded-br-sm bg-forest-700 text-cream-50"
                    : message.isSystem
                      ? "rounded-bl-sm border border-clay-300 bg-clay-100 text-clay-700"
                      : "rounded-bl-sm border border-cream-200 bg-white text-forest-900"
                }`}
              >
                <p
                  className={`mb-1 flex items-center gap-2 text-[10px] font-semibold uppercase tracking-wide ${
                    mine ? "text-cream-100/70" : "text-forest-900/50"
                  }`}
                >
                  {!mine ? (
                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-forest-100 text-[9px] text-forest-800">
                      {initials(message.senderName ?? "PL")}
                    </span>
                  ) : null}
                  {who}
                </p>
                <p className="leading-relaxed">{message.body}</p>
                <p className={`mt-1.5 text-[10px] ${mine ? "text-cream-100/60" : "text-forest-900/40"}`}>
                  {formatDateTime(message.createdAt)}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {canReply ? (
        <ActionForm
          action={sendMessageAction}
          submitLabel="Send message"
          className="border-t border-cream-200 pt-4"
        >
          <input type="hidden" name="applicationId" value={applicationId} />
          {viewerRole === "admin" ? (
            <label className="label" htmlFor="recipientRole">Send to</label>
          ) : null}
          {viewerRole === "admin" ? (
            <select id="recipientRole" name="recipientRole" className="input mb-3 sm:max-w-xs" defaultValue="adopter">
              <option value="adopter">Adopter</option>
              <option value="rehomer">Rehomer</option>
              <option value="admin">Internal admin note</option>
            </select>
          ) : (
            <p className="mb-2 text-xs text-forest-900/60">
              Messages go to the PLF case manager – rehomer and adopter never contact each other directly.
            </p>
          )}
          <textarea name="body" rows={3} required minLength={3} className="input" placeholder="Write your message…" />
        </ActionForm>
      ) : (
        <p className="rounded-xl border border-cream-200 bg-cream-50 px-4 py-3 text-xs text-forest-900/60">
          Messaging is closed for this case.
        </p>
      )}
    </div>
  );
}
