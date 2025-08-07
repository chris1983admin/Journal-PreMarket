
'use client';

import { TradingAccount } from '@/lib/types';
import { useMemo } from 'react';
import { Bar, BarChart, CartesianGrid, XAxis, YAxis, Tooltip, ResponsiveContainer, LabelList } from 'recharts';

const formatCurrency = (value: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(value);

const truncateText = (text: string, maxLength: number) => {
    if (text.length <= maxLength) return text;
    return `${text.substring(0, maxLength)}...`;
}

export function PnlBarChart({ accounts }: { accounts: TradingAccount[] }) {
  const chartData = useMemo(() => {
    return accounts.map(account => {
      const pnl = account.currentBalance - account.initialCapital;
      return {
        name: account.name,
        pnl: pnl,
      };
    });
  }, [accounts]);

  return (
    <div className="h-[300px]">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={chartData}
          margin={{
            top: 20,
            right: 20,
            left: 0,
            bottom: 20,
          }}
        >
          <CartesianGrid strokeDasharray="3 3" vertical={false} />
          <XAxis 
            dataKey="name" 
            stroke="#888888" 
            fontSize={12} 
            tickLine={false} 
            axisLine={false} 
            angle={-25}
            textAnchor="end"
            height={50}
            tickFormatter={(value) => truncateText(value, 15)}
           />
          <YAxis stroke="#888888" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `$${value}`} />
          <Tooltip 
            cursor={{ fill: 'hsl(var(--muted))' }}
            contentStyle={{
                backgroundColor: 'hsl(var(--background))',
                borderColor: 'hsl(var(--border))',
                borderRadius: 'var(--radius)'
            }}
            formatter={(value: number) => {
                return [formatCurrency(value), 'P/L'];
            }}
            labelFormatter={(label) => {
                const originalName = accounts.find(acc => truncateText(acc.name, 15) === label)?.name || label;
                return <span className="font-bold">{originalName}</span>
            }}
          />
          <Bar dataKey="pnl" radius={[4, 4, 0, 0]}>
             {chartData.map((entry, index) => (
              <Bar key={`cell-${index}`} dataKey="pnl" fill={entry.pnl >= 0 ? 'hsl(var(--chart-2))' : 'hsl(var(--chart-1))'} />
            ))}
            <LabelList 
                dataKey="pnl" 
                position="top" 
                formatter={(value: number) => formatCurrency(value)}
                fontSize={12}
                fill='hsl(var(--foreground))'
            />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
