// Temporary passwords an owner can read out at the counter: two medicinal plants
// and four digits, e.g. "Tulsi-4827-Neem". Employees must replace it on first
// sign-in, and the server locks the account after 5 wrong tries.

const HERBS = [
  "Tulsi",
  "Neem",
  "Amla",
  "Haldi",
  "Adrak",
  "Pudina",
  "Ajwain",
  "Jeera",
  "Methi",
  "Brahmi",
  "Giloy",
  "Ashoka",
  "Arjuna",
  "Shatavari",
  "Guggul",
  "Triphala",
  "Elaichi",
  "Laung",
  "Kesar",
  "Dalchini",
  "Saunf",
  "Kalonji",
  "Moringa",
  "Aloe",
  "Bael",
  "Jamun",
  "Karela",
  "Lemon",
  "Mulethi",
  "Vacha",
  "Nagkesar",
  "Kokum",
];

function randomIndex(max: number): number {
  const buffer = new Uint32Array(1);
  // Rejection sampling avoids modulo bias.
  const limit = Math.floor(0x1_0000_0000 / max) * max;
  do {
    crypto.getRandomValues(buffer);
  } while ((buffer[0] ?? 0) >= limit);
  return (buffer[0] ?? 0) % max;
}

export function generateTempPassword(): string {
  const first = HERBS[randomIndex(HERBS.length)];
  let second = HERBS[randomIndex(HERBS.length)];
  while (second === first) second = HERBS[randomIndex(HERBS.length)];
  const digits = String(randomIndex(10_000)).padStart(4, "0");
  return `${first}-${digits}-${second}`;
}
