import { useState, useCallback } from 'react';
import axios from 'axios';
import { studentService } from '../services/api';
import type { Student, StudentPayload } from '../types';

type PartialPayload = Partial<StudentPayload>;

export type ToastState = { msg: string; type: 'success' | 'error' } | null;

export function useStudents() {
  const [students, setStudents] = useState<Student[]>([]);
  const [fetching, setFetching] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<ToastState>(null);
  const [highlightedId, setHighlightedId] = useState<string | null>(null);

  const showToast = (msg: string, type: 'success' | 'error') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3500);
  };

  const highlight = (id: string) => {
    setHighlightedId(id);
    setTimeout(() => setHighlightedId(null), 2500);
  };

  const fetchStudents = useCallback(async (silent = false) => {
    if (silent) setRefreshing(true);
    else setFetching(true);
    try {
      const data = await studentService.getAll();
      setStudents(data);
    } catch {
      if (!silent) showToast('Erro ao buscar alunos. Backend está ligado?', 'error');
    } finally {
      if (silent) setRefreshing(false);
      else setFetching(false);
    }
  }, []);

  const createStudent = async (payload: StudentPayload): Promise<boolean> => {
    setSaving(true);
    try {
      const created = await studentService.create(payload);
      await fetchStudents(true);
      showToast('Aluno cadastrado com sucesso!', 'success');
      highlight(created.id);
      return true;
    } catch (err) {
      const status = axios.isAxiosError(err) ? err.response?.status : null;
      showToast(
        status === 409 || status === 400
          ? 'Este e-mail já está cadastrado!'
          : 'Erro ao cadastrar. Verifique o backend.',
        'error'
      );
      return false;
    } finally {
      setSaving(false);
    }
  };

  const updateStudent = async (id: string, payload: PartialPayload): Promise<boolean> => {
    setSaving(true);
    try {
      await studentService.update(id, payload);
      await fetchStudents(true);
      showToast('Aluno atualizado com sucesso!', 'success');
      highlight(id);
      return true;
    } catch (err) {
      const status = axios.isAxiosError(err) ? err.response?.status : null;
      showToast(
        status === 409 || status === 400
          ? 'Este e-mail já está em uso por outro aluno!'
          : 'Erro ao atualizar. Verifique o backend.',
        'error'
      );
      return false;
    } finally {
      setSaving(false);
    }
  };

  const deleteStudent = async (id: string): Promise<boolean> => {
    try {
      await studentService.remove(id);
      await fetchStudents(true);
      showToast('Aluno removido com sucesso.', 'success');
      return true;
    } catch {
      showToast('Erro ao excluir aluno.', 'error');
      return false;
    }
  };

  return {
    students, fetching, refreshing, saving, toast, highlightedId,
    fetchStudents, createStudent, updateStudent, deleteStudent,
  };
}
