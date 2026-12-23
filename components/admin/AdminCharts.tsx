'use client';

import {
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

const DONUT_COLORS = ['#FF2A42', '#C8192E', '#991B2D', '#FF6B7D', '#522229', '#3A161D'];

export function AdminCharts({
  domainData,
  trendData,
}: {
  domainData: { domain: string; count: number }[];
  trendData: { label: string; submissions: number }[];
}) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div className="rounded-2xl border border-[#25252B] bg-[#111114] p-5">
        <h3 className="font-display text-sm font-semibold text-white mb-4">
          Submission Trends
        </h3>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={trendData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#25252B" />
              <XAxis dataKey="label" stroke="#9A9AA6" fontSize={11} />
              <YAxis stroke="#9A9AA6" fontSize={11} allowDecimals={false} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#111114',
                  border: '1px solid #25252B',
                  borderRadius: '10px',
                  fontSize: '12px',
                  color: '#F5F5F7',
                }}
              />
              <Line
                type="monotone"
                dataKey="submissions"
                stroke="#FF2A42"
                strokeWidth={2.5}
                dot={{ fill: '#FF2A42', r: 4 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="rounded-2xl border border-[#25252B] bg-[#111114] p-5">
        <h3 className="font-display text-sm font-semibold text-white mb-4">
          Submissions by Domain
        </h3>
        <div className="h-64 w-full flex items-center">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={domainData}
                dataKey="count"
                nameKey="domain"
                cx="50%"
                cy="50%"
                innerRadius={52}
                outerRadius={84}
                paddingAngle={3}
                stroke="#111114"
                strokeWidth={2}
              >
                {domainData.map((entry, idx) => (
                  <Cell key={entry.domain} fill={DONUT_COLORS[idx % DONUT_COLORS.length]} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  backgroundColor: '#111114',
                  border: '1px solid #25252B',
                  borderRadius: '10px',
                  fontSize: '12px',
                  color: '#F5F5F7',
                }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
