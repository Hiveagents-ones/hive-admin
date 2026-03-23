/**
 * ONES 像素风格 Logo 组件
 * 数据来源: /Users/prayer/grid/ones-logo-final.html (stage 4 logoData, rows 8-16, cols 8-27)
 */

const PIXEL_DATA = [
  [1,1,1,1,1,1,1,0,0,1,1,1,1,1,0,1,1,1,1,1],
  [1,0,0,0,1,0,1,0,0,1,0,0,0,0,0,1,0,0,0,1],
  [1,0,0,0,1,0,1,0,0,1,0,0,0,0,0,1,0,0,0,1],
  [1,0,0,0,1,0,1,0,0,1,0,0,0,0,0,1,0,0,0,0],
  [1,0,0,0,1,0,1,1,0,1,1,1,1,0,0,1,1,1,1,1],
  [1,0,0,0,1,0,0,1,0,1,0,0,0,0,0,0,0,0,0,1],
  [1,0,0,0,1,0,0,1,0,1,0,0,0,0,0,1,0,0,0,1],
  [1,0,0,0,1,0,0,1,0,1,0,0,0,0,0,1,0,0,0,1],
  [1,1,1,1,1,0,0,1,1,1,1,1,1,1,0,1,1,1,1,1],
];

const COLS = 20;
const ROWS = 9;

interface OnesLogoProps {
  collapsed?: boolean;
  color?: string;
  size?: number;
}

export default function OnesLogo({
  collapsed = false,
  color = "#222",
  size = 4,
}: OnesLogoProps) {
  // 折叠时缩小像素，仍显示完整 ONES
  const s = collapsed ? size * 0.55 : size;
  const gap = s * 0.15;
  const w = COLS * (s + gap) - gap;
  const h = ROWS * (s + gap) - gap;

  return (
    <svg
      width={w}
      height={h}
      viewBox={`0 0 ${w} ${h}`}
      style={{ transition: "width 0.2s ease, height 0.2s ease" }}
    >
      {PIXEL_DATA.map((row, y) =>
        row.map((cell, x) =>
          cell === 1 ? (
            <rect
              key={`${x}-${y}`}
              x={x * (s + gap)}
              y={y * (s + gap)}
              width={s}
              height={s}
              fill={color}
            />
          ) : null,
        ),
      )}
    </svg>
  );
}
