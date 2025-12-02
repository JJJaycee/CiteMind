import React from 'react';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer, Tooltip } from 'recharts';
import { AnalysisMetrics } from '../types';

interface MetricsChartProps {
  metrics: AnalysisMetrics;
}

const MetricsChart: React.FC<MetricsChartProps> = ({ metrics }) => {
  const data = [
    { subject: '研究相关性', A: metrics.relevance, fullMark: 100 },
    { subject: '写作清晰度', A: metrics.clarity, fullMark: 100 },
    { subject: '研究创新性', A: metrics.innovation, fullMark: 100 },
    { subject: '方法严谨性', A: metrics.methodology, fullMark: 100 },
  ];

  return (
    <div className="bg-white p-4 rounded-lg shadow-sm border border-academic-200 h-64 flex flex-col items-center justify-center">
      <h4 className="text-sm font-semibold text-academic-600 mb-2 uppercase tracking-wider">AI 评分维度</h4>
      <div className="w-full h-full" style={{ minHeight: '200px' }}>
        <ResponsiveContainer width="100%" height="100%">
          <RadarChart cx="50%" cy="50%" outerRadius="70%" data={data}>
            <PolarGrid stroke="#e2e8f0" />
            <PolarAngleAxis dataKey="subject" tick={{ fill: '#64748b', fontSize: 12 }} />
            <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
            <Radar
              name="Paper Score"
              dataKey="A"
              stroke="#3b82f6"
              strokeWidth={2}
              fill="#3b82f6"
              fillOpacity={0.2}
            />
            <Tooltip 
                contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                itemStyle={{ color: '#1e293b', fontWeight: 600 }}
            />
          </RadarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default MetricsChart;