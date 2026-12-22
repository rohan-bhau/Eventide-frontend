"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import { Button } from "./button";

export interface ConfirmDialogProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel: string;
  cancelLabel?: string;
  isDestructive?: boolean;
  isPending?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel,
  cancelLabel = "Cancel",
  isDestructive = false,
  isPending = false,
  onConfirm,
  onCancel,
}: ConfirmDialogProps): ReactNode {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const descriptionId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  // Fallback for browsers without native <dialog closedby="any"> support (e.g. Safari).
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || "closedBy" in HTMLDialogElement.prototype) return;

    let pressedOutside = false;
    const isOutside = (event: PointerEvent): boolean => {
      const rect = dialog.getBoundingClientRect();
      return (
        event.clientX < rect.left ||
        event.clientX > rect.right ||
        event.clientY < rect.top ||
        event.clientY > rect.bottom
      );
    };

    const handlePointerDown = (event: PointerEvent): void => {
      pressedOutside = isOutside(event);
    };

    const handlePointerUp = (event: PointerEvent): void => {
      if (pressedOutside && isOutside(event) && !isPending) {
        onCancel();
      }
    };

    dialog.addEventListener("pointerdown", handlePointerDown);
    dialog.addEventListener("pointerup", handlePointerUp);
    return () => {
      dialog.removeEventListener("pointerdown", handlePointerDown);
      dialog.removeEventListener("pointerup", handlePointerUp);
    };
  }, [isPending, onCancel]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
      onCancel={(event) => {
        event.preventDefault();
        if (!isPending) onCancel();
      }}
      {...({ closedby: isPending ? "none" : "any" } as Record<string, string>)}
      className="m-auto w-[calc(100%-2rem)] max-w-md rounded-lg border border-border-default bg-surface p-6 text-left shadow-sm"
    >
      <h1 id={titleId} className="text-lg font-semibold text-ink-primary">
        {title}
      </h1>
      <p id={descriptionId} className="mt-2 text-sm text-ink-secondary">
        {description}
      </p>
      <div className="mt-6 flex items-center justify-end gap-3">
        <Button
          variant="outline"
          autoFocus
          disabled={isPending}
          onClick={onCancel}
        >
          {cancelLabel}
        </Button>
        <Button
          variant={isDestructive ? "destructive" : "primary"}
          disabled={isPending}
          onClick={onConfirm}
        >
          {isPending ? "Working..." : confirmLabel}
        </Button>
      </div>
    </dialog>
  );
}
