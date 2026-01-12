'use client';

import React, { useMemo, memo } from 'react';
import type { Task } from './TaskItem';

export interface GraphDataPoint {
  label: string;
  value: number;
  color?: string;
}

export interface TaskProgressGraphProps {
  tasks: Task[];
  isLoading?: boolean;
  type?: 'completion' | 'priority' | 'timeline' | 'pie' | 'priority-pie';
  height?: number;
}

// Memoized graph component - only re-renders when graphData changes
const TaskProgressGraphComponent: React.FC<{
  graphData: GraphDataPoint[];
  isLoading: boolean;
  height: number;
  type: string;
}> = memo(({ graphData, isLoading, height, type }) => {
  // Calculate max value for scaling
  const maxValue = useMemo(() => {
    if (graphData.length === 0) return 1;
    return Math.max(...graphData.map((d) => d.value), 1);
  }, [graphData]);

  // SVG dimensions
  const width = 100;
  const padding = 12;
  const barWidth = Math.max(8, (width - padding * (graphData.length + 1)) / graphData.length);
  const chartHeight = height - 50; // Reserve space for labels

  if (isLoading) {
    return (
      <div className="animate-pulse" style={{ height: `${height}px` }}>
        <div className="h-full bg-gray-200 dark:bg-gray-700 rounded-lg"></div>
      </div>
    );
  }

  if (graphData.length === 0) {
    return (
      <div
        className="flex items-center justify-center text-gray-400 dark:text-gray-500 rounded-lg border border-gray-200 dark:border-gray-700"
        style={{ height: `${height}px` }}
      >
        No data to display
      </div>
    );
  }

  // Pie chart rendering
  if (type === 'pie' || type === 'priority-pie') {
    const total = graphData.reduce((sum, point) => sum + point.value, 0);
    if (total === 0) {
      return (
        <div
          className="flex items-center justify-center text-gray-400 dark:text-gray-500 rounded-lg border border-gray-200 dark:border-gray-700"
          style={{ height: `${height}px` }}
        >
          No data to display
        </div>
      );
    }

    const centerX = width / 2;
    const centerY = chartHeight / 2;
    const radius = Math.min(centerX, centerY) - 10;
    let currentAngle = -90; // Start from top

    const pieSlices = graphData.map((point, index) => {
      const percentage = point.value / total;
      const angle = percentage * 360; // Convert percentage to degrees
      const startAngle = currentAngle;
      const endAngle = currentAngle + angle;

      // Calculate arc path
      const startAngleRad = (startAngle * Math.PI) / 180;
      const endAngleRad = (endAngle * Math.PI) / 180;
      const x1 = centerX + radius * Math.cos(startAngleRad);
      const y1 = centerY + radius * Math.sin(startAngleRad);
      const x2 = centerX + radius * Math.cos(endAngleRad);
      const y2 = centerY + radius * Math.sin(endAngleRad);
      const largeArcFlag = angle > 180 ? 1 : 0;

      const pathData = [
        `M ${centerX} ${centerY}`,
        `L ${x1} ${y1}`,
        `A ${radius} ${radius} 0 ${largeArcFlag} 1 ${x2} ${y2}`,
        'Z',
      ].join(' ');

      // Label position (outside the pie)
      const labelAngle = (startAngle + endAngle) / 2;
      const labelAngleRad = (labelAngle * Math.PI) / 180;
      const labelX = centerX + (radius + 8) * Math.cos(labelAngleRad);
      const labelY = centerY + (radius + 8) * Math.sin(labelAngleRad);

      currentAngle = endAngle;

      return {
        path: pathData,
        color: point.color || '#3b82f6',
        label: point.label,
        value: point.value,
        percentage: Math.round(percentage * 100),
        labelX,
        labelY,
        index,
      };
    });

    return (
      <div className="w-full" style={{ height: `${height}px` }}>
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-full"
          preserveAspectRatio="xMidYMid meet"
        >
          {/* Pie slices */}
          {pieSlices.map((slice) => (
            <g key={slice.index}>
              <path
                d={slice.path}
                fill={slice.color}
                className="transition-all duration-300 hover:opacity-80"
                stroke="white"
                strokeWidth="1.5"
              />
              {/* Label with percentage */}
              {slice.percentage > 5 && (
                <text
                  x={slice.labelX}
                  y={slice.labelY}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  fontSize="6"
                  fill="currentColor"
                  className="text-gray-700 dark:text-gray-300 font-semibold"
                >
                  {slice.percentage}%
                </text>
              )}
            </g>
          ))}
        </svg>
        {/* Legend */}
        <div className="flex flex-wrap justify-center gap-4 mt-3 pt-3 border-t border-gray-200 dark:border-gray-700">
          {graphData.map((point, index) => (
            <div key={index} className="flex items-center gap-2">
              <div
                className="w-3.5 h-3.5 rounded-sm shadow-sm"
                style={{ backgroundColor: point.color || '#3b82f6' }}
              />
              <span className="text-xs font-medium text-gray-700 dark:text-gray-300">
                {point.label}
              </span>
              <span className="text-xs text-gray-500 dark:text-gray-400">
                ({point.value})
              </span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Bar chart or Line chart
  return (
    <div className="w-full" style={{ height: `${height}px` }}>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-full"
        preserveAspectRatio="none"
      >
        {/* Grid lines for bar/line charts */}
        {type !== 'timeline' && [0, 25, 50, 75, 100].map((percent) => (
          <line
            key={percent}
            x1="0"
            y1={(chartHeight * percent) / 100 + 10}
            x2={width}
            y2={(chartHeight * percent) / 100 + 10}
            stroke="currentColor"
            strokeWidth="0.3"
            className="text-gray-200 dark:text-gray-700"
            opacity="0.4"
          />
        ))}

        {/* Bars or Line */}
        {type === 'completion' || type === 'priority' ? (
          // Bar chart with improved styling
          graphData.map((point, index) => {
            const barHeight = maxValue > 0 ? (point.value / maxValue) * (chartHeight - 20) : 0;
            const x = padding + index * (barWidth + padding);
            const y = chartHeight - barHeight + 10;
            const color = point.color || '#3b82f6';

            return (
              <g key={index}>
                {/* Bar shadow effect */}
                <rect
                  x={x + 1}
                  y={y + 1}
                  width={barWidth}
                  height={barHeight}
                  fill="rgba(0,0,0,0.1)"
                  rx="4"
                  className="dark:opacity-20"
                />
                {/* Main bar */}
                <rect
                  x={x}
                  y={y}
                  width={barWidth}
                  height={barHeight}
                  fill={color}
                  className="transition-all duration-300 hover:opacity-90"
                  rx="4"
                />
                {/* Value label on top */}
                {point.value > 0 && (
                  <text
                    x={x + barWidth / 2}
                    y={y - 6}
                    textAnchor="middle"
                    fontSize="9"
                    fill="currentColor"
                    className="text-gray-800 dark:text-gray-200 font-semibold"
                  >
                    {point.value}
                  </text>
                )}
                {/* Category label at bottom */}
                <text
                  x={x + barWidth / 2}
                  y={height - 8}
                  textAnchor="middle"
                  fontSize="8"
                  fill="currentColor"
                  className="text-gray-600 dark:text-gray-400 font-medium"
                >
                  {point.label}
                </text>
              </g>
            );
          })
        ) : (
          // Line chart for timeline
          <g>
            {/* Area fill under line */}
            <defs>
              <linearGradient id="lineGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor={graphData[0]?.color || '#3b82f6'} stopOpacity="0.3" />
                <stop offset="100%" stopColor={graphData[0]?.color || '#3b82f6'} stopOpacity="0" />
              </linearGradient>
            </defs>
            <polygon
              points={`${padding},${chartHeight + 10} ${graphData
                .map(
                  (point, index) =>
                    `${padding + index * ((width - padding * 2) / (graphData.length - 1 || 1))},${
                      chartHeight + 10 - (point.value / maxValue) * (chartHeight - 20)
                    }`
                )
                .join(' ')} ${width - padding},${chartHeight + 10}`}
              fill="url(#lineGradient)"
            />
            <polyline
              points={graphData
                .map(
                  (point, index) =>
                    `${padding + index * ((width - padding * 2) / (graphData.length - 1 || 1))},${
                      chartHeight + 10 - (point.value / maxValue) * (chartHeight - 20)
                    }`
                )
                .join(' ')}
              fill="none"
              stroke={graphData[0]?.color || '#3b82f6'}
              strokeWidth="2.5"
              className="transition-all duration-300"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Data points */}
            {graphData.map((point, index) => {
              const x = padding + index * ((width - padding * 2) / (graphData.length - 1 || 1));
              const y = chartHeight + 10 - (point.value / maxValue) * (chartHeight - 20);
              const color = point.color || '#3b82f6';

              return (
                <g key={index}>
                  <circle
                    cx={x}
                    cy={y}
                    r="4"
                    fill="white"
                    stroke={color}
                    strokeWidth="2"
                    className="transition-all duration-300"
                  />
                  <text
                    x={x}
                    y={y - 10}
                    textAnchor="middle"
                    fontSize="8"
                    fill="currentColor"
                    className="text-gray-700 dark:text-gray-300 font-semibold"
                  >
                    {point.value}
                  </text>
                </g>
              );
            })}
          </g>
        )}
      </svg>
    </div>
  );
}, (prevProps, nextProps) => {
  // Custom comparison function - return true if props are equal (skip re-render)
  // Return false if props are different (re-render needed)
  if (prevProps.isLoading !== nextProps.isLoading) return false;
  if (prevProps.height !== nextProps.height) return false;
  if (prevProps.type !== nextProps.type) return false;
  
  // Deep comparison of graphData
  if (prevProps.graphData.length !== nextProps.graphData.length) return false;
  
  // Return true only if all data points are equal (skip re-render)
  const allEqual = prevProps.graphData.every((prevPoint, index) => {
    const nextPoint = nextProps.graphData[index];
    return (
      prevPoint.label === nextPoint.label &&
      prevPoint.value === nextPoint.value &&
      prevPoint.color === nextPoint.color
    );
  });
  
  return allEqual;
});

TaskProgressGraphComponent.displayName = 'TaskProgressGraphComponent';

// Main component that processes tasks into graph data
export const TaskProgressGraph: React.FC<TaskProgressGraphProps> = ({
  tasks,
  isLoading = false,
  type = 'completion',
  height = 200,
}) => {
  // Memoize graph data calculation - only recalculates when tasks or type changes
  const graphData = useMemo(() => {
    if (type === 'completion') {
      const completed = tasks.filter((t) => t.completed).length;
      const pending = tasks.filter((t) => !t.completed).length;
      
      return [
        { label: 'Completed', value: completed, color: '#10b981' },
        { label: 'Pending', value: pending, color: '#f59e0b' },
      ];
    }

    if (type === 'priority') {
      const priorityCounts = {
        high: tasks.filter((t) => t.priority === 'high').length,
        medium: tasks.filter((t) => t.priority === 'medium').length,
        low: tasks.filter((t) => t.priority === 'low').length,
        none: tasks.filter((t) => !t.priority).length,
      };

      return [
        { label: 'High', value: priorityCounts.high, color: '#ef4444' },
        { label: 'Medium', value: priorityCounts.medium, color: '#f59e0b' },
        { label: 'Low', value: priorityCounts.low, color: '#10b981' },
        { label: 'None', value: priorityCounts.none, color: '#6b7280' },
      ];
    }

    if (type === 'timeline') {
      // Group tasks by creation date (last 7 days)
      const days = 7;
      const today = new Date();
      const data: GraphDataPoint[] = [];

      for (let i = days - 1; i >= 0; i--) {
        const date = new Date(today);
        date.setDate(date.getDate() - i);
        const dateStr = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
        
        const tasksOnDay = tasks.filter((task) => {
          const taskDate = new Date(task.createdAt);
          return (
            taskDate.getDate() === date.getDate() &&
            taskDate.getMonth() === date.getMonth() &&
            taskDate.getFullYear() === date.getFullYear()
          );
        }).length;

        data.push({
          label: dateStr,
          value: tasksOnDay,
          color: '#3b82f6',
        });
      }

      return data;
    }

    if (type === 'pie') {
      // For pie chart, use completion data by default
      const completed = tasks.filter((t) => t.completed).length;
      const pending = tasks.filter((t) => !t.completed).length;
      
      return [
        { label: 'Completed', value: completed, color: '#10b981' },
        { label: 'Pending', value: pending, color: '#f59e0b' },
      ];
    }

    if (type === 'priority-pie') {
      // For priority pie chart, use priority data
      const priorityCounts = {
        high: tasks.filter((t) => t.priority === 'high').length,
        medium: tasks.filter((t) => t.priority === 'medium').length,
        low: tasks.filter((t) => t.priority === 'low').length,
        none: tasks.filter((t) => !t.priority).length,
      };

      return [
        { label: 'High', value: priorityCounts.high, color: '#ef4444' },
        { label: 'Medium', value: priorityCounts.medium, color: '#f59e0b' },
        { label: 'Low', value: priorityCounts.low, color: '#10b981' },
        { label: 'None', value: priorityCounts.none, color: '#6b7280' },
      ];
    }

    return [];
  }, [tasks, type]);

  return (
    <TaskProgressGraphComponent
      graphData={graphData}
      isLoading={isLoading}
      height={height}
      type={type}
    />
  );
};
