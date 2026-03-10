"use client";

import {
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar as RechartsRadar,
  RadarChart,
  ResponsiveContainer,
} from "recharts";

export type ReliabilityRadarPoint = {
  criterion: string;
  student: number;
  target: number;
};

export function ReliabilityRadar({
  data,
  compact = false,
}: {
  data: ReliabilityRadarPoint[];
  compact?: boolean;
}) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <RadarChart data={data} outerRadius={compact ? "68%" : "72%"}>
        <PolarGrid stroke="rgba(61,76,96,0.16)" />
        <PolarAngleAxis
          dataKey="criterion"
          tick={{
            fill: "#475467",
            fontSize: compact ? 11 : 12,
            fontWeight: 600,
          }}
        />
        <PolarRadiusAxis angle={90} domain={[0, 5]} tick={false} axisLine={false} />
        <RechartsRadar
          name="Suggested"
          dataKey="target"
          stroke="var(--accent-gold)"
          fill="var(--accent-gold)"
          fillOpacity={compact ? 0.14 : 0.18}
          isAnimationActive
          animationDuration={500}
        />
        <RechartsRadar
          name="Your rating"
          dataKey="student"
          stroke={compact ? "var(--accent-purple)" : "var(--accent-blue)"}
          fill={compact ? "var(--accent-purple)" : "var(--accent-blue)"}
          fillOpacity={0.3}
          isAnimationActive
          animationDuration={500}
        />
      </RadarChart>
    </ResponsiveContainer>
  );
}
