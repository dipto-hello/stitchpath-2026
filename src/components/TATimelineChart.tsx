interface SlackItem {
  id: string;
  slackDays: number;
  airPenaltyCents: number;
}

export function TATimelineChart({ items }: { items: SlackItem[] }) {
  const chartW = 620;
  const chartH = 220;
  const padL = 42;
  const padR = 16;
  const padT = 18;
  const padB = 48;
  const innerW = chartW - padL - padR;
  const innerH = chartH - padT - padB;

  const minVal = Math.min(-8, ...items.map((d) => d.slackDays));
  const maxVal = Math.max(20, ...items.map((d) => d.slackDays));
  const range = maxVal - minVal || 1;
  const yPos = (val: number) => padT + innerH - ((val - minVal) / range) * innerH;
  const zeroY = yPos(0);

  const slotW = innerW / Math.max(items.length, 1);
  const barW = Math.min(28, slotW * 0.62);
  const ticks = [minVal, 0, Math.round(maxVal / 2), maxVal];

  return (
    <div className="w-full overflow-x-auto">
      <svg
        viewBox={`0 0 ${chartW} ${chartH}`}
        className="w-full h-auto min-w-[360px]"
        role="img"
        aria-label="T&A vessel cutoff slack days by purchase order"
      >
        {ticks.map((t) => (
          <g key={t}>
            <line
              x1={padL}
              y1={yPos(t)}
              x2={chartW - padR}
              y2={yPos(t)}
              stroke={t === 0 ? '#141B29' : '#E2DDD3'}
              strokeWidth={t === 0 ? 1.4 : 1}
              strokeDasharray={t === 0 ? undefined : '3 3'}
            />
            <text
              x={padL - 8}
              y={yPos(t) + 3.5}
              textAnchor="end"
              fontSize="10"
              fill="#4B5565"
              fontFamily="JetBrains Mono, monospace"
            >
              {t > 0 ? `+${t}` : t}d
            </text>
          </g>
        ))}

        {items.map((item, idx) => {
          const x = padL + idx * slotW + (slotW - barW) / 2;
          const yVal = yPos(item.slackDays);
          const yTop = Math.min(zeroY, yVal);
          const height = Math.max(2, Math.abs(zeroY - yVal));
          const fill = item.slackDays < 0 ? '#B91C1C' : item.slackDays <= 3 ? '#B45309' : '#1F6E52';
          return (
            <g key={item.id}>
              <rect x={x} y={yTop} width={barW} height={height} rx="2" fill={fill} />
              <text
                x={x + barW / 2}
                y={item.slackDays < 0 ? yTop + height + 11 : yTop - 4}
                textAnchor="middle"
                fontSize="8.5"
                fontWeight="600"
                fill={fill}
                fontFamily="JetBrains Mono, monospace"
              >
                {item.slackDays > 0 ? `+${item.slackDays}` : item.slackDays}
              </text>
              <text
                x={x + barW / 2}
                y={chartH - 18}
                textAnchor="middle"
                fontSize="8.5"
                fill="#4B5565"
                fontFamily="JetBrains Mono, monospace"
              >
                {item.id.replace('SP-', '')}
              </text>
            </g>
          );
        })}

        <text x={padL} y={chartH - 3} fontSize="9" fill="#64748B" fontFamily="Plus Jakarta Sans, sans-serif">
          Slack_Days = Days_To_Cutoff - Remaining_Critical_Lead_Days (negative flags CUTOFF_BREACH_RISK)
        </text>
      </svg>
    </div>
  );
}
