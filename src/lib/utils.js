import { clsx } from "clsx";
import { twMerge } from "tailwind-merge"

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

export const getDaysLeft = (feeExpiry) => {
  if (!feeExpiry) return null;
  const diff = new Date(feeExpiry) - new Date();
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
};

// "ali khan" -> "Ali Khan"; other letters are left as typed
export const capitalizeName = (name = "") =>
  name.replace(/(^|\s)\p{Ll}/gu, (match) => match.toUpperCase());
