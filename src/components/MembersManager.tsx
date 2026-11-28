import { useState } from 'react';
import type { FormEvent } from 'react';
import { MemberManager } from '../logic/members/MemberManager';
import type { Expense } from '../models/expense';
import type { Member } from '../models/member';

interface MembersManagerProps {
  members: readonly Member[];
  expenses: readonly Expense[];
  defaultOpen?: boolean;
  onAddMember: (name: string) => void;
  onRemoveMember: (memberId: string) => void;
}

const memberManager = new MemberManager();

export function MembersManager({
  members,
  expenses,
  defaultOpen = false,
  onAddMember,
  onRemoveMember,
}: MembersManagerProps) {
  const [nameInput, setNameInput] = useState('');
  const [error, setError] = useState<string | null>(null);

  function handleAdd(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    const check = memberManager.validateNewName(nameInput, members);
    if (!check.ok) {
      setError(check.error);
      return;
    }
    onAddMember(check.name);
    setNameInput('');
    setError(null);
  }

  return (
    <details className="crew-manager" open={defaultOpen}>
      <summary className="crew-manager-summary">Manage friends ({members.length})</summary>
      <div className="crew-manager-body">
        <form className="crew-add-form" onSubmit={handleAdd} noValidate>
          <div className="crew-add-row">
            <label htmlFor="new-friend-name" className="field-label">
              Friend name
            </label>
            <div className="crew-add-controls">
              <input
                id="new-friend-name"
                type="text"
                className="input"
                placeholder="e.g. Vikram"
                value={nameInput}
                aria-invalid={error !== null}
                aria-describedby={error !== null ? 'new-friend-name-error' : undefined}
                onChange={(event) => {
                  setNameInput(event.target.value);
                  if (error !== null) {
                    setError(null);
                  }
                }}
              />
              <button type="submit" className="btn btn-sm btn-primary">
                Add friend
              </button>
            </div>
            {error !== null && (
              <p id="new-friend-name-error" className="field-error" role="alert">
                {error}
              </p>
            )}
          </div>
        </form>

        <ul className="crew-chips">
          {members.map((member) => {
            const removable = memberManager.canRemove(member.id, expenses);
            return (
              <li key={member.id} className="crew-chip">
                <span>{member.name}</span>
                <button
                  type="button"
                  className="btn btn-sm"
                  disabled={!removable}
                  aria-label={`Remove ${member.name}`}
                  title={removable ? `Remove ${member.name}` : 'Cannot remove a friend included in an expense'}
                  onClick={() => onRemoveMember(member.id)}
                >
                  Remove
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </details>
  );
}
