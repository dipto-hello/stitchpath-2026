import type { CostingBreakdown } from '../types/domain';
import { formatCents } from '../engine/costing';

export function CostWaterfallChart({ costing }: { costing: CostingBreakdown }) {
  const segments = [
    { label: 'Fabric', value: costing.fabric_cents, color: '#141B29' },
    { label: 'Trims', value: costing.trims_cents, color: '#B84A27' },
    { label: 'Wash/Print', value: costing.wash_print_cents, color: '#64748B' },
    { label: 'CM', value: costing.cm_cents, color: '#1F6E52' },
    { label: 'Comm/LC', value: costing.commercial_lc_cents, color: '#9A7B4F' },
  ];

  const maxVal = Math.max(costing.total_fob_cents, costing.target_fob_cents, 400);
  const scaleMax = Math.ceil(maxVal / 50) * 50;
  const chartW = 540;
  const chartH = 220;
  const padL = 48;
  const padR = 20;
  const padT = 22;
  const padB = 42;
  const innerW = chartW - padL - padR;
  const innerH = chartH - padT - padB;

  const yPos = (val: number) => padT + innerH - (val / scaleMax) * innerH;
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((t) => Math.round(scaleMax * t));

  const barCount = segments.length + 1;
  const slotW = innerW / barCount;
  const barW = Math.min(48, slotW * 0.62);

  let running = 0;

  return (
    <div className="w-full overflow-x-auto">
      <svg
        viewBox={`0 0 ${chartW} ${chartH}`}
        className="w-full h-auto min-w-[340px]"
        role="img"
        aria-label={`FOB cost waterfall totaling ${formatCents(costing.total_fob_cents)} against target ${formatCents(costing.target_fob_cents)}`}
      >
        {/* Dashed gridlines & Y axis labels */}
        {ticks.map((tick) => (
          <g key={tick}>
            <line
              x1={padL}
              y1={yPos(tick)}
              x2={chartW - padR}
              y2={yPos(tick)}
              stroke="#E2DDD3"
              strokeDasharray="3 3"
            />
            <text
              x={padL - 8}
              y={yPos(tick) + 4}
              textAnchor="end"
              fontSize="10"
              fill="#4B5565"
              fontFamily="JetBrains Mono, monospace"
            >
              {(tick / 100).toFixed(2)}
            </text>
          </g>
        ))}

        {/* Target FOB line */}
        <line
          x1={padL}
          y1={yPos(costing.target_fob_cents)}
          x2={chartW - padR}
          y2={yPos(costing.target_fob_cents)}
          stroke="#B84A27"
          strokeWidth="1.5"
          strokeDasharray="5 4"
        />
        <rect
          x={padL + 4}
          y={yPos(costing.target_fob_cents) - 18}
          width="102"
          height="14"
          rx="3"
          fill="#FFFFFF"
          fillOpacity="0.92"
        />
        <text
          x={padL + 8}
          y={yPos(costing.target_fob_cents) - 7}
          textAnchor="start"
          fontSize="10"
          fill="#B84A27"
          fontWeight="600"
          fontFamily="JetBrains Mono, monospace"
        >
          Target {formatCents(costing.target_fob_cents)}
        </text>

        {/* Waterfall segments */}
        {segments.map((seg, i) => {
          const start = running;
          running += seg.value;
          const x = padL + i * slotW + (slotW - barW) / 2;
          const yTop = yPos(running);
          const height = Math.max(2, yPos(start) - yTop);
          return (
            <g key={seg.label}>
              <rect x={x} y={yTop} width={barW} height={height} rx="2" fill={seg.color} />
              <text
                x={x + barW / 2}
                y={yTop - 5}
                textAnchor="middle"
                fontSize="9.5"
                fill="#141B29"
                fontFamily="JetBrains Mono, monospace"
              >
                {seg.value}¢
              </text>
              <text
                x={x + barW / 2}
                y={chartH - 18}
                textAnchor="middle"
                fontSize="10"
                fill="#4B5565"
                fontFamily="Plus Jakarta Sans, sans-serif"
              >
                {seg.label}
              </text>
            </g>
          );
        })}

        {/* Total FOB bar */}
        {(() => {
          const x = padL + segments.length * slotW + (slotW - barW) / 2;
          const yTop = yPos(costing.total_fob_cents);
          const height = Math.max(2, yPos(0) - yTop);
          const fill = costing.net_margin_cents < 0 ? '#B91C1C' : '#1F6E52';
          return (
            <g>
              <rect x={x} y={yTop} width={barW} height={height} rx="2" fill={fill} />
              <text
                x={x + barW / 2}
                y={yTop - 5}
                textAnchor="middle"
                fontSize="9.5"
                fontWeight="600"
                fill={fill}
                fontFamily="JetBrains Mono, monospace"
              >
                {costing.total_fob_cents}¢
              </text>
              <text
                x={x + barW / 2}
                y={chartH - 18}
                textAnchor="middle"
                fontSize="10"
                fontWeight="600"
                fill="#141B29"
                fontFamily="Plus Jakarta Sans, sans-serif"
              >
                Total FOB
              </text>
            </g>
          );
        })()}

        <text
          x={padL}
          y={chartH - 3}
          fontSize="9"
          fill="#64748B"
          fontFamily="Plus Jakarta Sans, sans-serif"
        >
          Y-axis: USD per piece (integer cents engine)
        </text>
      </svg>
    </div>
  );
}
