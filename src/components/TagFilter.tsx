"use client";

import * as SelectPrimitive from "@radix-ui/react-select";
import styles from "./TagFilter.module.css";

interface TagFilterProps {
  tags: string[];
  selected: string[];
  onChange: (tags: string[]) => void;
}

export function TagFilter({ tags, selected, onChange }: TagFilterProps) {
  if (tags.length === 0) return null;

  return (
    <SelectPrimitive.Root
      value={selected.length === 0 ? "all" : selected.join(",")}
      onValueChange={(val) => {
        if (val === "all") {
          onChange([]);
        } else {
          onChange(val.split(",").filter(Boolean));
        }
      }}
    >
      <SelectPrimitive.Trigger className={styles.trigger} aria-label="Filter by tag">
        <SelectPrimitive.Value placeholder="All tags" />
        <SelectPrimitive.Icon className={styles.icon}>
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <path d="m6 9 6 6 6-6" />
          </svg>
        </SelectPrimitive.Icon>
      </SelectPrimitive.Trigger>

      <SelectPrimitive.Portal>
        <SelectPrimitive.Content className={styles.content} position="popper" sideOffset={4}>
          <SelectPrimitive.Viewport className={styles.viewport}>
            <SelectPrimitive.Item value="all" className={styles.item}>
              <SelectPrimitive.ItemText>All tags</SelectPrimitive.ItemText>
            </SelectPrimitive.Item>
            {tags.map((tag) => (
              <SelectPrimitive.Item key={tag} value={tag} className={styles.item}>
                <SelectPrimitive.ItemIndicator className={styles.check}>
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                    <path d="M20 6 9 17l-5-5" />
                  </svg>
                </SelectPrimitive.ItemIndicator>
                <SelectPrimitive.ItemText>{tag}</SelectPrimitive.ItemText>
              </SelectPrimitive.Item>
            ))}
          </SelectPrimitive.Viewport>
        </SelectPrimitive.Content>
      </SelectPrimitive.Portal>
    </SelectPrimitive.Root>
  );
}
