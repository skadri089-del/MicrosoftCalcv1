/** Format number as Dutch locale with 2 decimals. Handles NaN and Infinity safely. */
export const fmt = (n: number): string => {
  const safe = typeof n === "number" && isFinite(n) ? n : 0;
  return safe.toLocaleString("nl-NL", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
};

/** Copy text to clipboard, returns success boolean */
export const copyToClipboard = async (text: string): Promise<boolean> => {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
};
