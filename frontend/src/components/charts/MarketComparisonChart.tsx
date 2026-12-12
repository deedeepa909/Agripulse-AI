import React from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { MarketSummaryItem } from '../../types/agri';
import { formatINR } from '../../utils/analytics';

interface MarketComparisonChartProps {
  data: MarketSummaryItem[];
  height?: number;
}

export const MarketComparisonChart: React.FC<MarketComparisonChartProps> = ({
  data,
  height = 300,
}) => {
  return (
    <div style={{ width: '100%', height }}>
      <ResponsiveContainer>
        <BarChart data={data} margin={{ top: 10, right: 16, left: 4, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#DDF1E2" vertical={false} />
          <XAxis
            dataKey="market"
            tick={{ fontSize: 12, fill: '#123C2C', fontWeight: 600 }}
            tickLine={false}
            axisLine={{ stroke: '#DDF1E2' }}
          />
          <YAxis
            tick={{ fontSize: 11, fill: '#185C43' }}
            tickLine={false}
            axisLine={false}
            tickFormatter={(val: number) => `₹${val}`}
            width={62}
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
          <Bar dataKey="lowest_price" name="Lowest Price" fill="#8BAF91" radius={[6, 6, 0, 0]} />
          <Bar dataKey="average_price" name="Average Price" fill="#23865B" radius={[6, 6, 0, 0]} />
          <Bar dataKey="highest_price" name="Highest Price" fill="#123C2C" radius={[6, 6, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};
