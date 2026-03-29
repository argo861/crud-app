"use client";

import * as DialogPrimitive from "@radix-ui/react-dialog";
import styles from "./DeleteDialog.module.css";

interface DeleteDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  contactName: string;
  onConfirm: () => void;
}

export function DeleteDialog({ open, onOpenChange, contactName, onConfirm }: DeleteDialogProps) {
  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className={styles.overlay} />
        <DialogPrimitive.Content className={styles.content}>
          <DialogPrimitive.Title className={styles.title}>
            Delete contact?
          </DialogPrimitive.Title>
          <DialogPrimitive.Description className={styles.description}>
            Are you sure you want to delete <strong>{contactName}</strong>? This action cannot be
            undone.
          </DialogPrimitive.Description>
          <div className={styles.actions}>
            <DialogPrimitive.Close className={styles.cancelBtn}>Cancel</DialogPrimitive.Close>
            <button
              className={styles.deleteBtn}
              onClick={() => {
                onConfirm();
                onOpenChange(false);
              }}
            >
              Delete
            </button>
          </div>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
