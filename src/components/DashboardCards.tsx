import { useMemo } from 'react';
import type { Student } from '../types';

interface Props {
  students: Student[];
  fetching: boolean;
}

export function DashboardCards({ students, fetching }: Props) {
  const stats = useMemo(() => {
    if (!students.length) return { total: 0, avgAge: '—', active: 0 };
    const avgAge = (students.reduce((s, a) => s + a.age, 0) / students.length).toFixed(1);
    // "Ativos" = alunos no semestre 1–8 (critério padrão)
    const active = students.filter(s => s.semester >= 1 && s.semester <= 8).length;
    return { total: students.length, avgAge, active };
  }, [students]);

  const cards = [
    {
      icon: '👥',
      label: 'Total de Alunos',
      value: fetching ? '...' : stats.total,
      color: 'var(--primary)',
    },
    {
      icon: '📅',
      label: 'Média de Idade',
      value: fetching ? '...' : `${stats.avgAge} anos`,
      color: '#f59e0b',
    },
    {
      icon: '✅',
      label: 'Alunos Ativos',
      value: fetching ? '...' : stats.active,
      color: '#10b981',
    },
  ];

  return (
    <div className="dashboard-cards">
      {cards.map(c => (
        <div key={c.label} className="dash-card">
          <span className="dash-card-icon">{c.icon}</span>
          <div>
            <p className="dash-card-label">{c.label}</p>
            <p className="dash-card-value" style={{ color: c.color }}>{c.value}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
