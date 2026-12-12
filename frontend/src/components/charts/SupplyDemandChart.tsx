import React from 'react';
import {
  Bar,
  CartesianGrid,
  ComposedChart,
  Legend,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { PriceHistoryPoint } from '../../types/agri';
import { formatINR, formatNumber } from '../../utils/analytics';

interface SupplyDemandChartProps {
  data: PriceHistoryPoint[];
  height?: number;
}

export const SupplyDemandChart: React.FC<SupplyDemandChartProps> = ({
  data,
  height = 330,
}) => {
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
            minTickGap={28}
          />
          <YAxis
            yAxisId="left"
            tick={{ fontSize: 11, fill: '#185C43' }}
            tickLine={false}
            axisLine={false}
            tickFormatter={(val: number) => `₹${val}`}
            width={60}
          />
          <YAxis
            yAxisId="right"
            orientation="right"
            tick={{ fontSize: 11, fill: '#23865B' }}
            tickLine={false}
            axisLine={false}
            tickFormatter={(val: number) => `${val}q`}
            width={50}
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
            formatter={(value: unknown, name: unknown) => {
              if (String(name).includes('Arrival')) {
                return [`${formatNumber(Number(value), 1)} q`, 'Arrival Quantity'];
              }
              return [formatINR(Number(value), 2), 'Modal Price'];
            }}
          />
          <Legend wrapperStyle={{ fontSize: '12px', color: '#123C2C' }} />
          <Bar
            yAxisId="right"
            dataKey="arrival_quantity"
            name="Arrival Quantity (q)"
            fill="#8BAF91"
            fillOpacity={0.65}
            radius={[4, 4, 0, 0]}
          />
          <Line
            yAxisId="left"
            type="monotone"
            dataKey="price"
            name="Modal Price (₹/q)"
            stroke="#123C2C"
            strokeWidth={2.4}
            dot={false}
          />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
};
