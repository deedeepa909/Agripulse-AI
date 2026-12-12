import React from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { formatINR } from '../../utils/analytics';

interface PriceTrendPoint {
  date: string;
  price: number;
  ma?: number;
}

interface PriceTrendChartProps {
  data: PriceTrendPoint[];
  height?: number;
  showMovingAverage?: boolean;
}

export const PriceTrendChart: React.FC<PriceTrendChartProps> = ({
  data,
  height = 320,
  showMovingAverage = true,
}) => {
  return (
    <div style={{ width: '100%', height }}>
      <ResponsiveContainer>
        <AreaChart data={data} margin={{ top: 10, right: 16, left: 4, bottom: 0 }}>
          <defs>
            <linearGradient id="greenPriceFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#23865B" stopOpacity={0.32} />
              <stop offset="95%" stopColor="#DDF1E2" stopOpacity={0.05} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#DDF1E2" vertical={false} />
          <XAxis
            dataKey="date"
            tick={{ fontSize: 11, fill: '#185C43' }}
            tickLine={false}
            axisLine={{ stroke: '#DDF1E2' }}
            minTickGap={28}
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
              name === 'ma' ? '7-Day Moving Avg' : 'Modal Price',
            ]}
          />
          <Area
            type="monotone"
            dataKey="price"
            name="price"
            stroke="#185C43"
            strokeWidth={2.5}
            fill="url(#greenPriceFill)"
            activeDot={{ r: 5, fill: '#123C2C', stroke: '#FFFFFF', strokeWidth: 2 }}
          />
          {showMovingAverage && (
            <Line
              type="monotone"
              dataKey="ma"
              name="ma"
              stroke="#48A66A"
              strokeWidth={2}
              strokeDasharray="5 4"
              dot={false}
            />
          )}
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
};
