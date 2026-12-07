// Calendar controls represent a day at local midnight.
export function localDateKey(date: Date): string {
  const year = String(date.getFullYear()).padStart(4, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

// Prisma represents a database DATE at UTC midnight.
export function storedDateKey(date: Date): string {
  return new Date(date).toISOString().slice(0, 10);
}

export function formatStoredDate(date: Date, options: Intl.DateTimeFormatOptions): string {
  return new Date(date).toLocaleDateString("en-US", { ...options, timeZone: "UTC" });
}
