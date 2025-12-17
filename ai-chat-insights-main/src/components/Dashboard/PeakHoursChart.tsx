import { useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Clock } from 'lucide-react';
import { ProcessedChatRecord } from '@/types/chat';
import { Skeleton } from '@/components/ui/skeleton';

interface PeakHoursChartProps {
  data: ProcessedChatRecord[];
  loading: boolean;
}

export function PeakHoursChart({ data, loading }: PeakHoursChartProps) {
  const chartData = useMemo(() => {
    const hourCounts = Array.from({ length: 24 }, (_, i) => ({
      hour: `${i.toString().padStart(2, '0')}:00`,
      count: 0,
    }));

    data.forEach((record) => {
      hourCounts[record.hour].count++;
    });

    return hourCounts;
  }, [data]);

  const peakHour = useMemo(() => {
    const max = chartData.reduce((prev, current) => 
      (prev.count > current.count) ? prev : current
    );
    return max.count > 0 ? max.hour : null;
  }, [chartData]);

  if (loading) {
    return (
      <div className="bg-card rounded-xl border border-border p-6 shadow-sm">
        <Skeleton className="h-6 w-48 mb-4" />
        <Skeleton className="h-[300px] w-full" />
      </div>
    );
  }

  return (
    <div className="bg-card rounded-xl border border-border p-6 shadow-sm">
      <div className="flex items-center gap-2 mb-6">
        <Clock className="h-5 w-5 text-chart-2" />
        <h2 className="text-lg font-semibold text-foreground">Peak Hours</h2>
        {peakHour && (
          <span className="text-sm text-muted-foreground ml-auto">
            Peak: <span className="font-medium text-chart-2">{peakHour}</span>
          </span>
        )}
      </div>
      
      {data.length === 0 ? (
        <div className="h-[300px] flex items-center justify-center text-muted-foreground">
          No data available
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
            <XAxis 
              dataKey="hour" 
              tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }}
              tickLine={{ stroke: 'hsl(var(--border))' }}
              axisLine={{ stroke: 'hsl(var(--border))' }}
              interval={2}
            />
            <YAxis 
              tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }}
              tickLine={{ stroke: 'hsl(var(--border))' }}
              axisLine={{ stroke: 'hsl(var(--border))' }}
            />
            <Tooltip 
              contentStyle={{
                backgroundColor: 'hsl(var(--card))',
                border: '1px solid hsl(var(--border))',
                borderRadius: '8px',
                boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
              }}
              labelStyle={{ color: 'hsl(var(--foreground))', fontWeight: 600 }}
              formatter={(value: number) => [value, 'Questions']}
            />
            <Bar 
              dataKey="count" 
              fill="hsl(var(--chart-2))" 
              radius={[4, 4, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}
