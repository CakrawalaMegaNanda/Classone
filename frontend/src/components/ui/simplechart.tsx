import React from 'react';

interface SimpleChartProps {
  data: number[];
  labels?: string[];
  color?: string;
  height?: number;
}

export const SimpleChart: React.FC<SimpleChartProps> = ({ 
  data, 
  labels, 
  color = '#3b82f6',
  height = 80 
}) => {
  const maxValue = Math.max(...data);
  const minValue = Math.min(...data);

  return (
    <div className="w-full" style={{ height: `${height}px` }}>
      <div className="flex items-end justify-between h-full space-x-1">
        {data.map((value, index) => {
          const percentage = ((value - minValue) / (maxValue - minValue)) * 100;
          const barHeight = percentage > 0 ? Math.max(percentage * 0.8, 10) : 0;
          
          return (
            <div key={index} className="flex flex-col items-center flex-1">
              <div
                className="w-full rounded-t transition-all duration-500 ease-out"
                style={{
                  height: `${barHeight}%`,
                  backgroundColor: color,
                  opacity: 0.7 + (index * 0.3) / data.length
                }}
              />
              {labels && (
                <span className="text-xs text-gray-500 mt-1 truncate w-full text-center">
                  {labels[index]}
                </span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};