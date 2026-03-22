import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useStudents } from '../hooks/useStudents';
import { useAuth } from '../hooks/useAuth';
import { StudentForm } from '../components/StudentForm';
import { StudentTable } from '../components/StudentTable';
import { Toast } from '../components/Toast';
import { ConfirmModal } from '../components/ConfirmModal';
import { DashboardCards } from '../components/DashboardCards';
import { SemesterChart } from '../components/SemesterChart';
import type { Student } from '../types';
import '../App.css';

export function DashboardPage() {
  const navigate = useNavigate();
  const { logout } = useAuth();

  const [darkMode, setDarkMode] = useState(() => {
    const saved = localStorage.getItem('edu-theme');
    if (saved) return saved === 'dark';
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  const [editing, setEditing] = useState<Student | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Student | null>(null);

  const {
    students, fetching, saving, toast, highlightedId,
    fetchStudents, createStudent, updateStudent, deleteStudent,
  } = useStudents();

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', darkMode ? 'dark' : 'light');
    localStorage.setItem('edu-theme', darkMode ? 'dark' : 'light');
  }, [darkMode]);

  useEffect(() => { fetchStudents(); }, [fetchStudents]);

  const handleSubmit = async (payload: Omit<Student, 'id'>) => {
    if (editing) {
      const ok = await updateStudent(editing.id, payload);
      if (ok) setEditing(null);
      return ok;
    }
    return createStudent(payload);
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    await deleteStudent(deleteTarget.id);
    setDeleteTarget(null);
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="app-wrapper">
      <Toast toast={toast} />

      {deleteTarget && (
        <ConfirmModal
          name={deleteTarget.name}
          onConfirm={handleConfirmDelete}
          onCancel={() => setDeleteTarget(null)}
        />
      )}

      <header className="app-header">
        <div className="header-brand">
          <span className="brand-icon">🎓</span>
          <div>
            <h1>EduEduca</h1>
            <p className="brand-sub">Sistema de Gestão de Alunos</p>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button
            className="theme-toggle"
            onClick={() => setDarkMode(d => !d)}
            aria-label="Alternar tema"
          >
            {darkMode ? '☀️ Modo Claro' : '🌙 Modo Escuro'}
          </button>
          <button className="theme-toggle" onClick={handleLogout} aria-label="Sair">
            🚪 Sair
          </button>
        </div>
      </header>

      {/* Dashboard cards + gráfico */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <DashboardCards students={students} fetching={fetching} />
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.1 }}
      >
        <SemesterChart students={students} fetching={fetching} />
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.2 }}
      >
        <StudentForm
          editing={editing}
          saving={saving}
          onSubmit={handleSubmit}
          onCancel={() => setEditing(null)}
        />
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.3 }}
      >
        <StudentTable
          students={students}
          fetching={fetching}
          highlightedId={highlightedId}
          onEdit={s => { setEditing(s); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
          onDelete={s => setDeleteTarget(s)}
        />
      </motion.div>
    </div>
  );
}
