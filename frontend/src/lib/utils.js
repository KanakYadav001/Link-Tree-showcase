import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

/** Merge conditional class names and resolve Tailwind conflicts. Use this in every component's className prop. */
export function cn(...inputs) {
  return twMerge(clsx(inputs));
}
