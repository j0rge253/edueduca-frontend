import { memo } from 'react';
import type { ToastState } from '../hooks/useStudents';

interface Props { toast: ToastState }

const icons = { success: '✅', error: '❌' };

export const Toast = memo(({ toast }: Props) => {
  if (!toast) return null;
  return (
    <div className={`toast toast-${toast.type}`} role="alert" aria-live="polite">
      <span className="toast-icon">{icons[toast.type]}</span>
      {toast.msg}
    </div>
  );
});
