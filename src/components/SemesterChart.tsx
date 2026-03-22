import { useMemo } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell,
} from 'recharts';
import type { Student } from '../types';

interface Props {
  students: Student[];
  fetching: boolean;
}

export function SemesterChart({ students, fetching }: Props) {
  const data = useMemo(() => {
    const map: Record<number, number> = {};
    students.forEach(s => { map[s.semester] = (map[s.semester] || 0) + 1; });
    return Object.entries(map)
      .sort(([a], [b]) => Number(a) - Number(b))
      .map(([sem, count]) => ({ name: `${sem}º sem`, count }));
  }, [students]);

  if (fetching || data.length === 0) return null;

  return (
    <div className="card chart-card">
      <h2>📊 Alunos por Semestre</h2>
      <ResponsiveContainer width="100%" height={220}>
        <BarChart data={data} margin={{ top: 4, right: 16, left: -16, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
          <XAxis dataKey="name" tick={{ fill: 'var(--text-muted)', fontSize: 12 }} />
          <YAxis allowDecimals={false} tick={{ fill: 'var(--text-muted)', fontSize: 12 }} />
          <Tooltip
            contentStyle={{
              background: 'var(--surface)',
              border: '1px solid var(--border)',
              borderRadius: 8,
              color: 'var(--text)',
              fontSize: 13,
            }}
            formatter={(v: number) => [v, 'Alunos']}
          />
          <Bar dataKey="count" radius={[6, 6, 0, 0]}>
            {data.map((_, i) => (
              <Cell key={i} fill="var(--primary)" fillOpacity={0.75 + (i % 3) * 0.08} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
