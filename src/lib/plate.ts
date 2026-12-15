const ARABIC_DIGITS = ["٠", "١", "٢", "٣", "٤", "٥", "٦", "٧", "٨", "٩"];

/** Eastern Arabic numerals for the digits in a plate, as printed on the right of Puntland plates. */
export function plateArabicDigits(plate: string): string {
  return (plate.match(/\d/g) ?? []).map((d) => ARABIC_DIGITS[Number(d)]).join("");
}

/** Puntland plate format: 1-3 letters followed by exactly 3 digits, e.g. AB123. */
export const PLATE_PATTERN = /^[A-Z]{1,3}\d{3}$/;
export const PLATE_FORMAT_HINT = "1–3 letters + 3 digits, e.g. AB123";

/** Uppercase and drop spaces/hyphens, so "uw 968" and "UW-968" both become "UW968". */
export function normalizePlate(value: string): string {
  return value.toUpperCase().replace(/[\s-]/g, "");
}

export function isValidPlate(value: string): boolean {
  return PLATE_PATTERN.test(normalizePlate(value));
}

/** Hides the first character (e.g. "*W968") where a plate is shown as an example. */
export function maskPlate(plate: string): string {
  return plate.length > 1 ? `*${plate.slice(1)}` : plate;
}
