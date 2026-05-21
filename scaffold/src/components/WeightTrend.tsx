'use client';

import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';

interface WeightTrendProps {
  data: { date: string; weightKg: number }[];
  goalKg?: number;
}

/**
 * Weight trend chart. Tone is informational — no judgemental colouring.
 * Goal line only renders if explicitly set by user/clinician.
 */
export function WeightTrend({ data, goalKg }: WeightTrendProps) {
  if (data.length === 0) {
    return (
      <div className="card p-5 text-center">
        <p className="text-ink/70 text-sm">
          Log your weight to see a trend here. Aim for a rhythm that suits
          you — once a week is plenty for most people.
        </p>
      </div>
    );
  }

  return (
    <div className="card p-4">
      <p className="text-xs uppercase tracking-widest text-olive-700 mb-1">Weight trend</p>
      <ResponsiveContainer width="100%" height={180}>
        <LineChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
          <XAxis
            dataKey="date"
            stroke="#8A9088"
            fontSize={11}
            tickMargin={6}
            tickFormatter={(s) => s.slice(5)}
          />
          <YAxis stroke="#8A9088" fontSize={11} domain={['auto', 'auto']} width={36} />
          <Tooltip
            contentStyle={{ borderRadius: 12, borderColor: '#E2EAD8' }}
            labelStyle={{ color: '#1F2A24' }}
            formatter={(v: number) => [`${v.toFixed(1)} kg`, 'Weight']}
          />
          {goalKg && (
            <ReferenceLine
              y={goalKg}
              stroke="#C2643A"
              strokeDasharray="4 4"
              label={{ value: 'Goal', position: 'right', fill: '#C2643A', fontSize: 11 }}
            />
          )}
          <Line
            type="monotone"
            dataKey="weightKg"
            stroke="#3D5A3A"
            strokeWidth={2}
            dot={{ r: 2.5, fill: '#3D5A3A' }}
            activeDot={{ r: 4 }}
            isAnimationActive={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
