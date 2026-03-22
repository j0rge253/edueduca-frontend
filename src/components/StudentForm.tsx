import { useState, useEffect, memo } from 'react';
import type { Student, StudentPayload } from '../types';
import { COURSES } from '../types';

interface Props {
  editing: Student | null;
  saving: boolean;
  onSubmit: (payload: StudentPayload) => Promise<boolean>;
  onCancel: () => void;
}

const empty = { name: '', email: '', age: '', semester: '', course: '' };

function validate(f: typeof empty) {
  const e: Record<string, string> = {};
  if (f.name.trim().length < 3) e.name = 'Nome deve ter ao menos 3 letras.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email)) e.email = 'Email inválido.';
  if (f.age === '' || Number(f.age) < 0) e.age = 'Idade deve ser 0 ou maior.';
  if (f.semester === '' || Number(f.semester) < 1) e.semester = 'Semestre deve ser >= 1.';
  if (!f.course) e.course = 'Selecione um curso.';
  return e;
}

export const StudentForm = memo(({ editing, saving, onSubmit, onCancel }: Props) => {
  const [form, setForm] = useState(empty);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (editing) {
      setForm({
        name: editing.name,
        email: editing.email,
        age: String(editing.age),
        semester: String(editing.semester),
        course: editing.course ?? '',
      });
    } else {
      setForm(empty);
    }
    setErrors({});
    setTouched({});
  }, [editing]);

  const set = (field: string, value: string) => {
    const next = { ...form, [field]: value };
    setForm(next);
    if (touched[field]) setErrors(validate(next));
  };

  const blur = (field: string) => {
    setTouched(t => ({ ...t, [field]: true }));
    setErrors(validate(form));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const allTouched = { name: true, email: true, age: true, semester: true, course: true };
    setTouched(allTouched);
    const errs = validate(form);
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    const ok = await onSubmit({
      name: form.name.trim(),
      email: form.email.trim(),
      age: Number(form.age),
      semester: Number(form.semester),
      course: form.course as StudentPayload['course'],
    });
    if (ok && !editing) setForm(empty);
  };

  const inputField = (id: string, placeholder: string, type = 'text', extra?: object) => (
    <div className="field">
      <input
        id={id}
        type={type}
        placeholder={placeholder}
        value={form[id as keyof typeof form]}
        onChange={e => set(id, e.target.value)}
        onBlur={() => blur(id)}
        className={errors[id] && touched[id] ? 'input-error' : ''}
        aria-describedby={errors[id] ? `${id}-err` : undefined}
        {...extra}
      />
      {errors[id] && touched[id] && (
        <span id={`${id}-err`} className="field-error" role="alert">{errors[id]}</span>
      )}
    </div>
  );

  return (
    <div className="card form-card">
      <h2>{editing ? '✏️ Editar Aluno' : '➕ Novo Cadastro'}</h2>
      <form onSubmit={handleSubmit} className="student-form" noValidate>
        {inputField('name', 'Nome Completo')}
        {inputField('email', 'Email', 'email')}
        {inputField('age', 'Idade', 'number', { min: 0 })}
        {inputField('semester', 'Semestre', 'number', { min: 1 })}

        {/* Campo Curso — ocupa linha inteira */}
        <div className="field field-full">
          <select
            id="course"
            value={form.course}
            onChange={e => set('course', e.target.value)}
            onBlur={() => blur('course')}
            className={`filter-select course-select${errors.course && touched.course ? ' input-error' : ''}`}
            aria-describedby={errors.course ? 'course-err' : undefined}
          >
            <option value="">Selecione o Curso</option>
            {COURSES.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
          {errors.course && touched.course && (
            <span id="course-err" className="field-error" role="alert">{errors.course}</span>
          )}
        </div>

        <div className="form-actions">
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving
              ? <><span className="spinner" /> Salvando...</>
              : editing ? '💾 Atualizar' : '💾 Salvar Aluno'}
          </button>
          {editing && (
            <button type="button" className="btn btn-secondary" onClick={onCancel} disabled={saving}>
              Cancelar
            </button>
          )}
        </div>
      </form>
    </div>
  );
});
