import { memo } from 'react';

interface Props {
  name: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export const ConfirmModal = memo(({ name, onConfirm, onCancel }: Props) => (
  <div className="modal-overlay" role="dialog" aria-modal="true" aria-labelledby="modal-title">
    <div className="modal">
      <div className="modal-icon">🗑️</div>
      <h3 id="modal-title">Excluir aluno?</h3>
      <p>Tem certeza que deseja excluir <strong>{name}</strong>? Esta ação não pode ser desfeita.</p>
      <div className="modal-actions">
        <button className="btn btn-secondary" onClick={onCancel}>Cancelar</button>
        <button className="btn btn-danger" onClick={onConfirm}>Sim, excluir</button>
      </div>
    </div>
  </div>
));
