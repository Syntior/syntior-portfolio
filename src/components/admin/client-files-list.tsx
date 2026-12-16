"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { Download, Eye, Paperclip, Trash2 } from "lucide-react";
import { deleteFileAction, type AdminFormState } from "@/actions/admin";
import { Button } from "@/components/ui/button";
import { useActionNotification } from "@/lib/notify";

export type ClientFileRow = {
  id: string;
  messageId: string;
  name: string;
  size: string;
  sender: string;
  received: string;
  viewable: boolean;
};

const initial: AdminFormState = { status: "idle" };

/**
 * Every client file on Cloudinary, newest first, with View, Download and
 * Delete. Delete asks to confirm in the row before anything is removed.
 */
export function ClientFilesList({ files }: { files: ClientFileRow[] }) {
  const [state, action, pending] = useActionState(deleteFileAction, initial);
  const [confirming, setConfirming] = useState<string | null>(null);
  useActionNotification(state);

  if (files.length === 0) {
    return (
      <div className="mt-6 rounded-xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
        No client files yet. Files sent with the consultation form show up here.
      </div>
    );
  }

  return (
    <ul role="list" className="mt-6 divide-y divide-border rounded-lg ring-1 ring-border">
      {files.map((file) => (
        <li key={file.id} className="px-3 py-3">
          <div className="flex flex-wrap items-center gap-3">
            <Paperclip aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-medium">{file.name}</span>
              <span className="block text-xs text-muted-foreground">
                {file.size} · from{" "}
                <Link href={`/admin/messages/${file.messageId}`} className="text-primary hover:underline">
                  {file.sender}
                </Link>{" "}
                · {file.received}
              </span>
            </span>
            <div className="flex shrink-0 gap-2">
              {file.viewable ? (
                <Button asChild variant="outline" size="sm">
                  <a href={`/admin/files/${file.id}?view=1`} target="_blank" rel="noopener noreferrer">
                    <Eye aria-hidden="true" data-icon="inline-start" />
                    View
                    <span className="sr-only"> {file.name} (opens in a new tab)</span>
                  </a>
                </Button>
              ) : null}
              <Button asChild variant="outline" size="sm">
                <a href={`/admin/files/${file.id}`} download>
                  <Download aria-hidden="true" data-icon="inline-start" />
                  Download
                  <span className="sr-only"> {file.name}</span>
                </a>
              </Button>
              <Button
                type="button"
                variant="destructive"
                size="sm"
                aria-expanded={confirming === file.id}
                onClick={() => setConfirming(confirming === file.id ? null : file.id)}
              >
                <Trash2 aria-hidden="true" data-icon="inline-start" />
                Delete
                <span className="sr-only"> {file.name}</span>
              </Button>
            </div>
          </div>

          {confirming === file.id ? (
            <form
              action={action}
              className="mt-3 flex flex-wrap items-center justify-end gap-3 rounded-lg bg-destructive/5 p-3"
            >
              <input type="hidden" name="id" value={file.id} />
              <p className="mr-auto text-sm">
                Delete <strong className="font-semibold">{file.name}</strong> from Cloudinary? This cannot be undone.
                The message stays.
              </p>
              <Button type="button" variant="outline" size="sm" onClick={() => setConfirming(null)}>
                Cancel
              </Button>
              <Button type="submit" variant="destructive" size="sm" disabled={pending}>
                {pending ? "Deleting…" : "Delete file"}
              </Button>
            </form>
          ) : null}
        </li>
      ))}
    </ul>
  );
}
