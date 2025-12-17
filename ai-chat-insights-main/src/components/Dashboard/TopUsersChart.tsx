import { useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Users } from 'lucide-react';
import { ProcessedChatRecord } from '@/types/chat';
import { Skeleton } from '@/components/ui/skeleton';

interface TopUsersChartProps {
  data: ProcessedChatRecord[];
  loading: boolean;
}

export function TopUsersChart({ data, loading }: TopUsersChartProps) {
  const chartData = useMemo(() => {
    const userCounts = data.reduce((acc, record) => {
      const displayName = record.displayName || record.userID || 'Unknown';
      const key = `${displayName}|${record.userID}`; // Use both for uniqueness
      acc[key] = (acc[key] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    return Object.entries(userCounts)
      .map(([key, count]) => {
        const [displayName, userId] = key.split('|');
        return {
          userId: displayName.length > 15 ? `${displayName.slice(0, 15)}...` : displayName,
          fullUserId: displayName,
          originalUserId: userId,
          questions: count,
        };
      })
      .sort((a, b) => b.questions - a.questions)
      .slice(0, 10);
  }, [data]);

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
        <Users className="h-5 w-5 text-chart-3" />
        <h2 className="text-lg font-semibold text-foreground">Top Active Users</h2>
        <span className="text-sm text-muted-foreground ml-auto">Top 10</span>
      </div>
      
      {chartData.length === 0 ? (
        <div className="h-[300px] flex items-center justify-center text-muted-foreground">
          No data available
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={chartData} layout="vertical">
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" horizontal={false} />
            <XAxis 
              type="number"
              tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }}
              tickLine={{ stroke: 'hsl(var(--border))' }}
              axisLine={{ stroke: 'hsl(var(--border))' }}
            />
            <YAxis 
              type="category"
              dataKey="userId"
              tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }}
              tickLine={{ stroke: 'hsl(var(--border))' }}
              axisLine={{ stroke: 'hsl(var(--border))' }}
              width={100}
            />
            <Tooltip 
              contentStyle={{
                backgroundColor: 'hsl(var(--card))',
                border: '1px solid hsl(var(--border))',
                borderRadius: '8px',
                boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
              }}
              labelStyle={{ color: 'hsl(var(--foreground))', fontWeight: 600 }}
              formatter={(value: number, name: string, props: any) => [
                value, 
                'Questions'
              ]}
              labelFormatter={(label, payload) => {
                const data = payload?.[0]?.payload;
                return data ? `${data.fullUserId} (ID: ${data.originalUserId})` : label;
              }}
            />
            <Bar 
              dataKey="questions" 
              fill="hsl(var(--chart-3))" 
              radius={[0, 4, 4, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}
