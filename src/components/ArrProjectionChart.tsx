const ARR_YEARS = [
  { year: 'Y1', core: 0.48, pro: 0.3, ent: 0, total: 0.78, label: '$0.78M' },
  { year: 'Y2', core: 2.2, pro: 1.8, ent: 0.6, total: 4.6, label: '$4.6M' },
  { year: 'Y3', core: 7.2, pro: 7.2, ent: 3.6, total: 18.0, label: '$18.0M' },
  { year: 'Y4', core: 18.0, pro: 21.0, ent: 13.0, total: 52.0, label: '$52.0M' },
  { year: 'Y5', core: 34.0, pro: 36.0, ent: 30.0, total: 100.0, label: '$100.0M' },
];

export function ArrProjectionChart() {
  const chartW = 560;
  const chartH = 240;
  const padL = 52;
  const padR = 20;
  const padT = 24;
  const padB = 46;
  const innerW = chartW - padL - padR;
  const innerH = chartH - padT - padB;
  const maxVal = 100;
  const yPos = (val: number) => padT + innerH - (val / maxVal) * innerH;
  const ticks = [0, 25, 50, 75, 100];

  const slotW = innerW / ARR_YEARS.length;
  const barW = Math.min(54, slotW * 0.56);

  return (
    <div className="w-full overflow-x-auto">
      <svg
        viewBox={`0 0 ${chartW} ${chartH}`}
        className="w-full h-auto min-w-[340px]"
        role="img"
        aria-label="Projected annual recurring revenue from Year 1 $0.78M to Year 5 $100.0M"
      >
        {ticks.map((t) => (
          <g key={t}>
            <line
              x1={padL}
              y1={yPos(t)}
              x2={chartW - padR}
              y2={yPos(t)}
              stroke="#E2DDD3"
              strokeDasharray="3 3"
            />
            <text
              x={padL - 8}
              y={yPos(t) + 3.5}
              textAnchor="end"
              fontSize="10"
              fill="#4B5565"
              fontFamily="JetBrains Mono, monospace"
            >
              ${t}M
            </text>
          </g>
        ))}

        {ARR_YEARS.map((d, i) => {
          const x = padL + i * slotW + (slotW - barW) / 2;
          const hCore = (d.core / maxVal) * innerH;
          const hPro = (d.pro / maxVal) * innerH;
          const hEnt = (d.ent / maxVal) * innerH;

          const yCore = padT + innerH - hCore;
          const yPro = yCore - hPro;
          const yEnt = yPro - hEnt;

          return (
            <g key={d.year}>
              <rect x={x} y={yCore} width={barW} height={hCore} fill="#141B29" />
              {hPro > 0 && <rect x={x} y={yPro} width={barW} height={hPro} fill="#B84A27" />}
              {hEnt > 0 && <rect x={x} y={yEnt} width={barW} height={hEnt} fill="#1F6E52" />}
              <text
                x={x + barW / 2}
                y={yEnt - 6}
                textAnchor="middle"
                fontSize="10"
                fontWeight="600"
                fill="#141B29"
                fontFamily="JetBrains Mono, monospace"
              >
                {d.label}
              </text>
              <text
                x={x + barW / 2}
                y={chartH - 22}
                textAnchor="middle"
                fontSize="11"
                fontWeight="600"
                fill="#141B29"
                fontFamily="Plus Jakarta Sans, sans-serif"
              >
                {d.year}
              </text>
            </g>
          );
        })}

        <g transform={`translate(${padL}, ${chartH - 7})`} fontSize="9.5" fill="#4B5565" fontFamily="Plus Jakarta Sans, sans-serif">
          <rect x="0" y="-7" width="8" height="8" fill="#141B29" />
          <text x="12" y="0">Factory Core ($4K/yr)</text>
          <rect x="126" y="-7" width="8" height="8" fill="#B84A27" />
          <text x="138" y="0">Buying House Pro ($12K/yr)</text>
          <rect x="282" y="-7" width="8" height="8" fill="#1F6E52" />
          <text x="294" y="0">Enterprise Group ($40K/yr)</text>
          <text x="485" y="0" textAnchor="end" fontFamily="JetBrains Mono, monospace" fill="#B84A27">
            PROJECTION
          </text>
        </g>
      </svg>
    </div>
  );
}
