
'use client';

import React, { useMemo } from 'react';
import { Trade } from '@/lib/types';
import { Calendar } from '@/components/ui/calendar';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from './ui/skeleton';
import { format, isSameDay } from 'date-fns';
import { cn } from '@/lib/utils';
import { TrendingUp } from 'lucide-react';
import { Timestamp } from 'firebase/firestore';

type DailySummary = {
  date: Date;
  netPnl: number;
  tradeCount: number;
};

const DayCell = ({ date, tradesByDay }: { date: Date; tradesByDay: Map<string, DailySummary> }) => {
    const dayKey = format(date, 'yyyy-MM-dd');
    const summary = tradesByDay.get(dayKey);

    const dayNumber = format(date, 'd');

    if (!summary) {
        return (
            <div className="flex h-full w-full flex-col items-end p-1">
                <span className="text-xs text-muted-foreground">{dayNumber}</span>
            </div>
        );
    }

    const { netPnl, tradeCount } = summary;
    const isPositive = netPnl > 0;
    const formatCurrency = (value: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(value);

    return (
        <div
            className={cn(
                "relative flex h-full w-full flex-col justify-between p-2 rounded-sm",
                isPositive ? "bg-green-100 dark:bg-green-900/40" : "bg-red-100 dark:bg-red-900/40",
            )}
        >
            <div className="self-end text-xs font-semibold text-foreground/80">{dayNumber}</div>
            <div className="flex flex-col items-center justify-center flex-1 text-center">
                <p className={`text-lg font-bold ${isPositive ? 'text-green-500' : 'text-red-500'}`}>
                    {isPositive ? '+' : ''}{formatCurrency(netPnl)}
                </p>
                <div className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
                    <TrendingUp className="h-3 w-3" />
                    <span>{tradeCount} {tradeCount === 1 ? 'trade' : 'trades'}</span>
                </div>
            </div>
        </div>
    );
};


export function JournalCalendar({ trades, loading }: { trades: Trade[], loading: boolean }) {
  const tradesByDay = useMemo(() => {
    const map = new Map<string, DailySummary>();
    trades.forEach(trade => {
        // Handle both Date and Timestamp objects
        const tradeDate = trade.date instanceof Timestamp ? trade.date.toDate() : trade.date;
        const dayKey = format(tradeDate, 'yyyy-MM-dd');
        const pnl = trade.resultType === 'TP' ? trade.resultUSD : -trade.resultUSD;

        const existing = map.get(dayKey);
        if (existing) {
            existing.netPnl += pnl;
            existing.tradeCount += 1;
        } else {
            map.set(dayKey, {
                date: tradeDate,
                netPnl: pnl,
                tradeCount: 1,
            });
        }
    });
    return map;
  }, [trades]);

  if (loading) {
      return (
          <div>
              <Skeleton className="h-[700px] w-full" />
          </div>
      )
  }

  return (
    <div className='bg-card rounded-lg border p-1'>
        <Calendar
            components={{
              Day: ({ date }) => <DayCell date={date} tradesByDay={tradesByDay} />,
            }}
            classNames={{
                months: "flex flex-col",
                month: "space-y-4 w-full",
                table: "w-full border-collapse",
                head_row: "flex border-b",
                head_cell: "text-muted-foreground font-normal text-[0.8rem] w-full py-2",
                row: "flex w-full",
                cell: "h-32 w-full text-sm p-1 relative border focus-within:relative focus-within:z-20",
                day: "h-full w-full p-0 font-normal",
                day_outside: "text-muted-foreground opacity-30",
                day_disabled: "text-muted-foreground opacity-30",
                day_selected: "",
                day_today: "",
            }}
        />
    </div>
  );
}
