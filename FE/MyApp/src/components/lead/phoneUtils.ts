export function maskPhoneNumber(phone: string) {
  const digitCount = [...phone].filter((character) => /\d/.test(character)).length;
  const visibleDigits = Math.min(3, Math.max(0, digitCount - 2));
  let digitIndex = 0;

  return [...phone].map((character) => {
    if (!/\d/.test(character)) return character;
    const currentIndex = digitIndex++;
    return currentIndex < visibleDigits || currentIndex >= digitCount - 2 ? character : '*';
  }).join('');
}
