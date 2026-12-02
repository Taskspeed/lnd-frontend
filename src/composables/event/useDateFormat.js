const MONTHS = { jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6, jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12 };

// "Nov 26, 2026 at 12:00 AM" -> "2026-11-26 00:00"
export function parseApiFormDate(value) {
  if (!value) return null;

  const m = String(value)
    .trim()
    .match(/^([A-Za-z]{3,9})\s+(\d{1,2}),\s*(\d{4})(?:\s+at)?\s+(\d{1,2}):(\d{2})\s*(AM|PM)$/i);

  // kung hindi tugma sa format na ito, subukan ang dating parser
  if (!m) return parseFormDate(value);

  const month = MONTHS[m[1].slice(0, 3).toLowerCase()];
  if (!month) return parseFormDate(value);

  let hours = Number(m[4]);
  const period = m[6].toUpperCase();
  if (period === "PM" && hours !== 12) hours += 12;
  if (period === "AM" && hours === 12) hours = 0;

  const pad = (n) => String(n).padStart(2, "0");
  return `${m[3]}-${pad(month)}-${pad(Number(m[2]))} ${pad(hours)}:${m[5]}`;
}