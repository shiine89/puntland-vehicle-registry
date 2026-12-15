const ARABIC_DIGITS = ["٠", "١", "٢", "٣", "٤", "٥", "٦", "٧", "٨", "٩"];

/** Eastern Arabic numerals for the digits in a plate, as printed on the right of Puntland plates. */
export function plateArabicDigits(plate: string): string {
  return (plate.match(/\d/g) ?? []).map((d) => ARABIC_DIGITS[Number(d)]).join("");
}
