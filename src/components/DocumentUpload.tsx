"use client";

import { ActionForm } from "@/components/ActionForm";
import { DOC_TYPES } from "@/lib/constants";
import { uploadVetDocumentAction } from "@/lib/actions";

export function DocumentUpload({ applicationId }: { applicationId: number }) {
  return (
    <ActionForm action={uploadVetDocumentAction} submitLabel="Upload document" submitVariant="outline">
      <input type="hidden" name="applicationId" value={applicationId} />
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="documentType">Document type</label>
          <select id="documentType" name="documentType" className="input" defaultValue="">
            <option value="" disabled>Choose…</option>
            {DOC_TYPES.map((type) => (
              <option key={type.value} value={type.value}>{type.label}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="label" htmlFor="fileName">File name</label>
          <input
            id="fileName"
            name="fileName"
            className="input"
            placeholder="e.g. brutus-health-check.pdf"
            required
          />
        </div>
      </div>
      <p className="mt-2 text-[11px] text-forest-900/55">
        Demo build: uploads are recorded as file references. Production wires this to secure object storage.
      </p>
    </ActionForm>
  );
}
