import { createHash } from "node:crypto";

export function seedUuid(table: string, seedId: string): string {
  const hex = createHash("sha1")
    .update(`glow-lush-salon-seed:${table}:${seedId}`)
    .digest("hex")
    .slice(0, 32)
    .split("");

  hex[12] = "5";
  hex[16] = ((parseInt(hex[16], 16) & 0x3) | 0x8).toString(16);

  const value = hex.join("");
  return `${value.slice(0, 8)}-${value.slice(8, 12)}-${value.slice(12, 16)}-${value.slice(16, 20)}-${value.slice(20)}`;
}
