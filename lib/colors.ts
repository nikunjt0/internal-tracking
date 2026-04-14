export const COLOR_PALETTE = [
  "#4f46e5",
  "#e11d48",
  "#10b981",
  "#f59e0b",
  "#0ea5e9",
  "#8b5cf6",
  "#14b8a6",
  "#f97316",
  "#d946ef",
  "#65a30d",
  "#0891b2",
  "#ec4899",
  "#ef4444",
  "#16a34a",
  "#eab308",
  "#475569",
];

export function pickColorForNewMember(existingMemberCount: number): string {
  return COLOR_PALETTE[existingMemberCount % COLOR_PALETTE.length];
}

export function ownerColor(): string {
  return COLOR_PALETTE[0];
}
