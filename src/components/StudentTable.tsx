import { useState, useMemo, memo, useCallback } from 'react';
import type { Student } from '../types';
import { SkeletonRow } from './SkeletonRow';

interface Props {
  students: Student[];
  fetching: boolean;
  highlightedId: string | null;
  onEdit: (s: Student) => void;
  onDelete: (s: Student) => void;
}

type SortKey = 'name' | 'age' | 'semester';
type SortDir = 'asc' | 'desc';

const PAGE_SIZE = 8;
const COL_COUNT = 6; // nome, email, curso, idade, semestre, ações

export const StudentTable = memo(({ students, fetching, highlightedId, onEdit, onDelete }: Props) => {
  const [search, setSearch] = useState('');
  const [semFilter, setSemFilter] = useState('');
  const [sortKey, setSortKey] = useState<SortKey>('name');
  const [sortDir, setSortDir] = useState<SortDir>('asc');
  const [page, setPage] = useState(1);

  const handleSort = useCallback((key: SortKey) => {
    setSortKey(prev => {
      if (prev === key) setSortDir(d => d === 'asc' ? 'desc' : 'asc');
      else setSortDir('asc');
      return key;
    });
    setPage(1);
  }, []);

  const semesters = useMemo(() =>
    [...new Set(students.map(s => s.semester))].sort((a, b) => a - b),
    [students]
  );

  const filtered = useMemo(() => {
    return students
      .filter(s => s.name.toLowerCase().includes(search.toLowerCase()))
      .filter(s => semFilter === '' || s.semester === Number(semFilter))
      .sort((a, b) => {
        const va = a[sortKey], vb = b[sortKey];
        if (typeof va === 'string') return sortDir === 'asc' ? va.localeCompare(vb as string) : (vb as string).localeCompare(va);
        return sortDir === 'asc' ? (va as number) - (vb as number) : (vb as number) - (va as number);
      });
  }, [students, search, semFilter, sortKey, sortDir]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const sortIcon = (key: SortKey) => {
    if (sortKey !== key) return <span className="sort-icon neutral">⇅</span>;
    return <span className="sort-icon active">{sortDir === 'asc' ? '▲' : '▼'}</span>;
  };

  return (
    <div className="card table-card">
      <div className="table-toolbar">
        <div className="toolbar-left">
          <h2>📋 Alunos</h2>
          <span className="badge">{filtered.length}</span>
        </div>
        <div className="toolbar-right">
          <input
            className="search-input"
            placeholder="🔍 Buscar por nome..."
            value={search}
            onChange={e => { setSearch(e.target.value); setPage(1); }}
            aria-label="Buscar aluno por nome"
          />
          <select
            className="filter-select"
            value={semFilter}
            onChange={e => { setSemFilter(e.target.value); setPage(1); }}
            aria-label="Filtrar por semestre"
          >
            <option value="">Todos os semestres</option>
            {semesters.map(s => (
              <option key={s} value={s}>{s}º semestre</option>
            ))}
          </select>
        </div>
      </div>

      <div className="table-wrapper">
        <table>
          <thead>
            <tr>
              <th className="sortable" onClick={() => handleSort('name')}>Nome {sortIcon('name')}</th>
              <th>Email</th>
              <th>Curso</th>
              <th className="sortable" onClick={() => handleSort('age')}>Idade {sortIcon('age')}</th>
              <th className="sortable" onClick={() => handleSort('semester')}>Semestre {sortIcon('semester')}</th>
              <th>Ações</th>
            </tr>
          </thead>
          <tbody>
            {fetching
              ? Array.from({ length: 5 }).map((_, i) => <SkeletonRow key={i} cols={COL_COUNT} />)
              : paginated.length === 0
                ? (
                  <tr>
                    <td colSpan={COL_COUNT} className="empty-cell">
                      <div className="empty-msg">
                        <span>🎓</span>
                        <p>Nenhum aluno encontrado.</p>
                      </div>
                    </td>
                  </tr>
                )
                : paginated.map(s => (
                  <tr key={s.id} className={highlightedId === s.id ? 'row-highlight' : ''}>
                    <td className="td-name">{s.name}</td>
                    <td className="td-email">{s.email}</td>
                    <td><span className="course-badge">{s.course ?? '—'}</span></td>
                    <td>{s.age} anos</td>
                    <td><span className="semester-badge">{s.semester}º</span></td>
                    <td className="actions-cell">
                      <button className="btn-icon btn-edit" onClick={() => onEdit(s)} title="Editar" aria-label={`Editar ${s.name}`}>✏️</button>
                      <button className="btn-icon btn-delete" onClick={() => onDelete(s)} title="Excluir" aria-label={`Excluir ${s.name}`}>🗑️</button>
                    </td>
                  </tr>
                ))
            }
          </tbody>
        </table>
      </div>

      {!fetching && totalPages > 1 && (
        <div className="pagination">
          <button className="page-btn" onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}>‹</button>
          {Array.from({ length: totalPages }).map((_, i) => (
            <button
              key={i}
              className={`page-btn ${page === i + 1 ? 'page-active' : ''}`}
              onClick={() => setPage(i + 1)}
            >
              {i + 1}
            </button>
          ))}
          <button className="page-btn" onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages}>›</button>
        </div>
      )}
    </div>
  );
});
