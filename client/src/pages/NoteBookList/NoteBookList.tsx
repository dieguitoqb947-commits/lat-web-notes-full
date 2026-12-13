import type { NoteBook } from '../../types';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import Icon from '../../components/Icon/Icon';
import { useAuth } from '../../contexts/AuthContext';

type Props = {
  notebooks: NoteBook[];
  selectedId: string;
  onSelect: (id: string) => void;
  onCreate: (name: string) => void;
  onRename: (id: string, name: string) => void;
  onDelete: (id: string) => void;
  trashActive: boolean;
  onOpenTrash: () => void;
};

function NoteBookList({
  notebooks,
  selectedId,
  onSelect,
  onCreate,
  onRename,
  onDelete,
  trashActive,
  onOpenTrash,
}: Props) {
  const { currentUser, logout } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [editingId, setEditingId] = useState('');
  const [draftName, setDraftName] = useState('');
  const initial = (currentUser?.name ?? '?').trim().charAt(0).toUpperCase() || '?';

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const textTrimmed = name.trim();
    if (!textTrimmed) return;
    onCreate(textTrimmed);
    setName('');
  }

  function handleRename(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const textTrimmed = draftName.trim();
    if (!textTrimmed || !editingId) return;
    onRename(editingId, textTrimmed);
    setEditingId('');
  }

  function handleLogout() {
    logout();
    navigate('/signin');
  }

  return (
    <aside className="notebooks">
      <div className="notebooks__brand">
        <span className="notebooks__mark" aria-hidden="true">
          S
        </span>
        <p className="notebooks__brand-name">SnapOne</p>
      </div>
      <p className="notebooks__label" id="notebooks-label">
        Cuadernos
      </p>
      <ul className="notebooks__list" aria-labelledby="notebooks-label">
        {notebooks.map((notebook) => {
          const isActive = !trashActive && notebook._id === selectedId;
          return (
            <li
              key={notebook._id}
              className={isActive ? 'notebooks__row notebooks__row_active' : 'notebooks__row'}
            >
              {editingId === notebook._id ? (
                <form className="notebooks__rename" onSubmit={handleRename}>
                  <input
                    className="notebooks__input"
                    type="text"
                    value={draftName}
                    aria-label="Nuevo nombre"
                    onChange={(event) => setDraftName(event.target.value)}
                  />
                  <button className="notebooks__button" type="submit">
                    Guardar
                  </button>
                </form>
              ) : (
                <>
                  <button
                    type="button"
                    className="notebooks__item"
                    onClick={() => onSelect(notebook._id)}
                  >
                    <Icon name="notebook" />
                    <span className="notebooks__name">{notebook.name}</span>
                  </button>
                  {isActive && (
                    <div className="notebooks__actions">
                      <button
                        type="button"
                        className="notebooks__action"
                        onClick={() => {
                          setEditingId(notebook._id);
                          setDraftName(notebook.name);
                        }}
                      >
                        <Icon name="pencil" />
                        Renombrar
                      </button>
                      <button
                        type="button"
                        className="notebooks__action notebooks__action_danger"
                        onClick={() => onDelete(notebook._id)}
                      >
                        <Icon name="trash" />
                        Borrar
                      </button>
                    </div>
                  )}
                </>
              )}
            </li>
          );
        })}
      </ul>
      <form className="notebooks__form" onSubmit={handleSubmit}>
        <input
          className="notebooks__input"
          type="text"
          placeholder="Nuevo cuaderno"
          value={name}
          onChange={(event) => setName(event.target.value)}
        />
        <button className="notebooks__button" type="submit">
          <Icon name="plus" />
          Crear
        </button>
      </form>
      <button
        type="button"
        className={
          trashActive ? 'notebooks__item notebooks__trash notebooks__item_active' : 'notebooks__item notebooks__trash'
        }
        onClick={onOpenTrash}
      >
        <Icon name="trash" />
        Papelera
      </button>
      <div className="notebooks__account">
        <div className="notebooks__user">
          <span className="notebooks__avatar" aria-hidden="true">
            {initial}
          </span>
          <div className="notebooks__user-text">
            <p className="notebooks__user-name">{currentUser?.name}</p>
            <p className="notebooks__user-email">{currentUser?.email}</p>
          </div>
        </div>
        <button type="button" className="notebooks__logout" onClick={handleLogout}>
          <Icon name="log-out" />
          Cerrar sesión
        </button>
      </div>
    </aside>
  );
}

export default NoteBookList;
