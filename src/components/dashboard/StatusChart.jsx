import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import ProgressBar from '../common/ProgressBar';

const STATUS_COLORS = {
  todo: '#94a3b8',
  in_progress: '#6366f1',
  completed: '#22c55e',
};

function ChartTooltip({ active, payload }) {
  if (!active || !payload || payload.length === 0) return null;
  const item = payload[0].payload;
  return (
    <div className="chart-tooltip">
      <span className="chart-tooltip__dot" style={{ background: item.color }} aria-hidden="true" />
      <span className="chart-tooltip__name">{item.name}</span>
      <strong className="chart-tooltip__value">{item.value}</strong>
    </div>
  );
}

/**
 * Donut chart (Recharts) + legend showing the task split by status.
 * Every number comes from the `stats` object computed in the data context.
 */
export default function StatusChart({ stats }) {
  const total = stats.totalTasks;
  const data = [
    { key: 'todo', name: 'To Do', value: stats.todo, color: STATUS_COLORS.todo },
    { key: 'in_progress', name: 'In Progress', value: stats.inProgress, color: STATUS_COLORS.in_progress },
    { key: 'completed', name: 'Completed', value: stats.completed, color: STATUS_COLORS.completed },
  ];
  const chartData = data.filter((entry) => entry.value > 0);

  return (
    <div className="status-chart">
      <div className="status-chart__plot">
        {total === 0 ? (
          <div className="status-chart__empty-ring" aria-hidden="true" />
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={chartData}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                innerRadius="72%"
                outerRadius="100%"
                paddingAngle={chartData.length > 1 ? 3 : 0}
                cornerRadius={6}
                startAngle={90}
                endAngle={-270}
                stroke="none"
                isAnimationActive
                animationDuration={650}
              >
                {chartData.map((entry) => (
                  <Cell key={entry.key} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip content={<ChartTooltip />} cursor={false} />
            </PieChart>
          </ResponsiveContainer>
        )}
        <div className="status-chart__center">
          <strong>{total}</strong>
          <span>{total === 1 ? 'Total task' : 'Total tasks'}</span>
        </div>
      </div>

      <ul className="status-chart__legend">
        {data.map((entry) => (
          <li key={entry.key} className="status-chart__legend-item">
            <span className="status-chart__swatch" style={{ background: entry.color }} aria-hidden="true" />
            <span className="status-chart__legend-label">{entry.name}</span>
            <span className="status-chart__legend-value">{entry.value}</span>
            <span className="status-chart__legend-pct">
              {total ? Math.round((entry.value / total) * 100) : 0}%
            </span>
          </li>
        ))}
      </ul>

      <div className="status-chart__footer">
        <div className="status-chart__footer-head">
          <span>Completion rate</span>
          <strong>{stats.completionRate}%</strong>
        </div>
        <ProgressBar value={stats.completionRate} tone="green" size="sm" label="Completion rate" />
      </div>
    </div>
  );
}
