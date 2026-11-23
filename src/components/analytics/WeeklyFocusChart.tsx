import React from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { DayFocusStat } from '../../stores/useStatsStore';
import { BarChart3, TrendingUp, Calendar } from 'lucide-react';

interface WeeklyFocusChartProps {
  data: DayFocusStat[];
  dailyAverageMinutes: number;
  mostProductiveDay: string;
}

export const WeeklyFocusChart: React.FC<WeeklyFocusChartProps> = ({
  data,
  dailyAverageMinutes,
  mostProductiveDay,
}) => {
  return (
    <div className="bg-theme-surface border border-theme-border rounded-2xl p-6 shadow-xs">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <div className="flex items-center gap-2">
            <BarChart3 size={18} className="text-theme-accent" />
            <h3 className="text-base font-semibold text-theme-text-primary">
              Weekly Focus Distribution
            </h3>
          </div>
          <p className="text-xs text-theme-text-muted mt-0.5">
            Focus duration over the past 7 days
          </p>
        </div>

        {/* Quick Insights */}
        <div className="flex items-center gap-4 text-xs">
          <div className="flex items-center gap-1.5 text-theme-text-secondary">
            <TrendingUp size={14} className="text-theme-accent" />
            <span>Avg: </span>
            <span className="font-semibold text-theme-text-primary">
              {dailyAverageMinutes}m / day
            </span>
          </div>

          <div className="flex items-center gap-1.5 text-theme-text-secondary">
            <Calendar size={14} className="text-theme-accent" />
            <span>Peak: </span>
            <span className="font-semibold text-theme-text-primary">
              {mostProductiveDay}
            </span>
          </div>
        </div>
      </div>

      {/* Chart */}
      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border-subtle)" />
            <XAxis
              dataKey="dayLabel"
              axisLine={false}
              tickLine={false}
              tick={{ fill: 'var(--text-muted)', fontSize: 12 }}
            />
            <YAxis
              axisLine={false}
              tickLine={false}
              tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
              unit="m"
            />
            <Tooltip
              content={({ active, payload }) => {
                if (active && payload && payload.length) {
                  const item = payload[0].payload as DayFocusStat;
                  return (
                    <div className="bg-theme-surface border border-theme-border rounded-xl shadow-card p-2.5 text-xs">
                      <span className="font-semibold text-theme-text-primary block">
                        {item.dayLabel} ({item.date})
                      </span>
                      <span className="text-theme-accent font-medium mt-0.5 block">
                        {item.focusMinutes} minutes focused
                      </span>
                      <span className="text-theme-text-muted text-[11px] block">
                        {item.sessionCount} {item.sessionCount === 1 ? 'session' : 'sessions'}
                      </span>
                    </div>
                  );
                }
                return null;
              }}
            />
            <Bar
              dataKey="focusMinutes"
              fill="var(--accent-primary)"
              radius={[6, 6, 0, 0]}
              maxBarSize={40}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
