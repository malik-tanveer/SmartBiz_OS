import React from 'react';
import { Bar, Doughnut, Line } from 'react-chartjs-2';
import {
  ArcElement,
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Filler,
  Legend,
  LinearScale,
  LineElement,
  PointElement,
  Tooltip,
} from 'chart.js';

ChartJS.register(ArcElement, BarElement, CategoryScale, Filler, Legend, LinearScale, LineElement, PointElement, Tooltip);

interface ChartRendererProps {
  type: 'line' | 'bar' | 'doughnut';
  data: any;
  options?: any;
}

const ChartRenderer: React.FC<ChartRendererProps> = ({ type, data, options }) => {
  const common = { data, options, className: 'h-full w-full' };
  if (type === 'line') return <Line {...common} />;
  if (type === 'doughnut') return <Doughnut {...common} />;
  return <Bar {...common} />;
};

export default ChartRenderer;
