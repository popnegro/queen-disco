export function CodeMark({ value, dim }: { value: string; dim?: boolean }) {
  const cells = pattern(value);
  return (
    <svg
      viewBox="0 0 21 21"
      className={`size-36 rounded-lg bg-fg p-1 ${dim ? "opacity-40" : ""}`}
      role="img"
      aria-label={`Código ${value}`}
    >
      {cells.map((on, i) =>
        on ? (
          <rect
            key={i}
            x={i % 21}
            y={Math.floor(i / 21)}
            width="1"
            height="1"
            className="fill-bg"
          />
        ) : null,
      )}
    </svg>
  );
}

function pattern(value: string) {
  const bits = new Array(21 * 21).fill(false);
  let h = 2166136261;
  for (let i = 0; i < value.length; i++) {
    h ^= value.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  const finder = (x: number, y: number) => {
    for (let dy = 0; dy < 7; dy++) {
      for (let dx = 0; dx < 7; dx++) {
        const edge = dx === 0 || dy === 0 || dx === 6 || dy === 6;
        const core = dx >= 2 && dx <= 4 && dy >= 2 && dy <= 4;
        bits[(y + dy) * 21 + (x + dx)] = edge || core;
      }
    }
  };
  finder(0, 0);
  finder(14, 0);
  finder(0, 14);
  for (let i = 0; i < bits.length; i++) {
    const x = i % 21;
    const y = Math.floor(i / 21);
    if (x < 8 && y < 8) continue;
    if (x > 12 && y < 8) continue;
    if (x < 8 && y > 12) continue;
    h = Math.imul(h ^ (i + 1), 16777619);
    bits[i] = (h >>> 0) % 3 !== 0;
  }
  return bits;
}
