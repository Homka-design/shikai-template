// Из трёх цветов клиента получает всю палитру и следит, чтобы текст всегда читался (контраст от 4.5).
type Rgb = [number, number, number];
const parse = (h: string): Rgb => {
  const s = h.replace('#', '');
  const f = s.length === 3 ? [...s].map((c) => c + c).join('') : s;
  return [0, 2, 4].map((i) => parseInt(f.slice(i, i + 2), 16)) as Rgb;
};
const hex = (c: Rgb) => '#' + c.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('');
const mix = (a: Rgb, b: Rgb, t: number) => a.map((v, i) => v + (b[i] - v) * t) as Rgb;
const lum = (c: Rgb) => {
  const [r, g, b] = c.map((v) => { const x = v / 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const ratio = (a: Rgb, b: Rgb) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };
export const contrast = (a: string, b: string) => ratio(parse(a), parse(b));

const WHITE: Rgb = [255, 255, 255];
const BLACK: Rgb = [0, 0, 0];

export function palette(c: { accent: string; background: string; text: string }) {
  const accent = parse(c.accent), bg = parse(c.background), text = parse(c.text);
  const dark = lum(bg) < 0.2;
  const surface = dark ? mix(bg, WHITE, 0.07) : lum(bg) > 0.94 ? mix(bg, text, 0.055) : mix(bg, WHITE, 0.85);
  // Подтягивает цвет к светлому или тёмному, пока он не станет читаемым на фоне.
  const readable = (from: Rgb, to: Rgb, on: Rgb[]) => {
    let out = from;
    for (let t = 0; t <= 1 && on.some((o) => ratio(out, o) < 4.6); t += 0.04) out = mix(from, to, t);
    return out;
  };
  const pole = dark ? WHITE : BLACK;
  const onAccent = ratio(accent, WHITE) >= 4.5 ? WHITE : [WHITE, BLACK].sort((a, b) => ratio(accent, b) - ratio(accent, a))[0];
  return {
    accent: hex(accent),
    'accent-hover': hex(mix(accent, onAccent === WHITE ? BLACK : WHITE, 0.14)),
    'on-accent': hex(onAccent),
    'accent-text': hex(readable(accent, pole, [bg, surface])),
    bg: hex(bg),
    surface: hex(surface),
    text: hex(text),
    muted: hex(readable(mix(text, bg, 0.36), text, [bg, surface])),
    line: hex(mix(bg, text, 0.16)),
    field: hex(mix(bg, text, 0.5)),
    error: hex(readable([190, 30, 40], pole, [bg, surface])),
  };
}
