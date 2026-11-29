import { useEffect, useRef } from "react";

// Draw a static topographic illustration without loading map tiles on the join screen.
function elevation(x, y) {
  const ridge = (cx, cy, sx, sy) =>
    Math.exp(-(((x - cx) / sx) ** 2 + ((y - cy) / sy) ** 2));
  return (
    ridge(0.63, 0.38, 0.35, 0.29) +
    0.65 * ridge(0.25, 0.72, 0.3, 0.36) +
    0.28 * Math.sin(8 * x + 2 * y) +
    0.14 * Math.cos(9 * y - 3 * x)
  );
}

export default function TerrainPanel() {
  const ref = useRef(null);
  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    function draw() {
      const { width, height } = canvas.getBoundingClientRect();
      if (!width || !height) return;
      const scale = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * scale);
      canvas.height = Math.round(height * scale);
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      const step = 8;
      const cols = Math.ceil(width / step) + 1,
        rows = Math.ceil(height / step) + 1;
      const values = Array.from({ length: rows }, (_, j) =>
        Array.from({ length: cols }, (_, i) =>
          elevation((i * step) / width, (j * step) / height),
        ),
      );
      for (let level = -10; level < 38; level++) {
        const threshold = level / 26;
        ctx.beginPath();
        for (let j = 0; j < rows - 1; j++) {
          for (let i = 0; i < cols - 1; i++) {
            const corners = [
              values[j][i],
              values[j][i + 1],
              values[j + 1][i + 1],
              values[j + 1][i],
            ];
            const dx = [0, 1, 1, 0],
              dy = [0, 0, 1, 1];
            let start = true;
            for (let k = 0; k < 4; k++) {
              const n = (k + 1) % 4;
              if (corners[k] < threshold === corners[n] < threshold) continue;
              const t = (threshold - corners[k]) / (corners[n] - corners[k]);
              const x = (i + dx[k] + t * (dx[n] - dx[k])) * step;
              const y = (j + dy[k] + t * (dy[n] - dy[k])) * step;
              if (start) ctx.moveTo(x, y);
              else ctx.lineTo(x, y);
              start = !start;
            }
          }
        }
        ctx.strokeStyle = level % 5 === 0 ? "#99ab76" : "#566a51";
        ctx.lineWidth = level % 5 === 0 ? 1.35 : 0.75;
        ctx.stroke();
      }
    }
    const observer = new ResizeObserver(draw);
    observer.observe(canvas);
    return () => observer.disconnect();
  }, []);
  return (
    <div className="terrain" aria-hidden="true">
      <canvas ref={ref} />
      <i className="point point-a" />
      <i className="point point-b" />
      <span className="north">↑ N</span>
    </div>
  );
}
