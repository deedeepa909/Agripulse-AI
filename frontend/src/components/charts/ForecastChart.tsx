import React from 'react';
import {
  Area,
  CartesianGrid,
  ComposedChart,
  Legend,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { ForecastPoint } from '../../types/agri';
import { formatINR } from '../../utils/analytics';

interface ForecastChartProps {
  data: ForecastPoint[];
  height?: number;
}

export const ForecastChart: React.FC<ForecastChartProps> = ({ data, height = 340 }) => {
  return (
    <div style={{ width: '100%', height }}>
      <ResponsiveContainer>
        <ComposedChart data={data} margin={{ top: 10, right: 16, left: 4, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#DDF1E2" vertical={false} />
          <XAxis
            dataKey="date"
            tick={{ fontSize: 11, fill: '#185C43' }}
            tickLine={false}
            axisLine={{ stroke: '#DDF1E2' }}
            minTickGap={24}
          />
          <YAxis
            tick={{ fontSize: 11, fill: '#185C43' }}
            tickLine={false}
            axisLine={false}
            tickFormatter={(val: number) => `₹${val}`}
            width={62}
            domain={['auto', 'auto']}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: '#FFFFFF',
              border: '1px solid #8BAF91',
              borderRadius: '12px',
              boxShadow: '0 8px 24px rgba(18, 60, 44, 0.12)',
              color: '#123C2C',
              fontSize: '12px',
            }}
            formatter={(value: unknown, name: unknown) => [
              formatINR(Number(value), 2),
              String(name),
            ]}
          />
          <Legend wrapperStyle={{ fontSize: '12px', color: '#123C2C' }} />
          <Area
            type="monotone"
            dataKey="upperBand"
            name="Upper Trend Band"
            stroke="none"
            fill="#DDF1E2"
            fillOpacity={0.8}
          />
          <Area
            type="monotone"
            dataKey="lowerBand"
            name="Lower Trend Band"
            stroke="none"
            fill="#FFFFFF"
            fillOpacity={0.9}
          />
          <Line
            type="monotone"
            dataKey="actualPrice"
            name="Actual Modal Price"
            stroke="#123C2C"
            strokeWidth={2.5}
            dot={false}
          />
          <Line
            type="monotone"
            dataKey="movingAverage"
            name="7-Day Avg"
            stroke="#8BAF91"
            strokeWidth={1.8}
            dot={false}
          />
          <Line
            type="monotone"
            dataKey="projectedPrice"
            name="Statistical Trend Estimate"
            stroke="#23865B"
            strokeWidth={2.5}
            strokeDasharray="6 4"
            dot={false}
          />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
};
