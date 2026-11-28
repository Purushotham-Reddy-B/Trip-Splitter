import type { Member } from '../models/member';

interface ShareInputsProps {
  kind: 'exact' | 'percent';
  members: readonly Member[];
  shares: Record<string, string>;
  shareErrors: Record<string, string> | undefined;
  onChange: (memberId: string, text: string) => void;
}

export function ShareInputs({ kind, members, shares, shareErrors, onChange }: ShareInputsProps) {
  const unit = kind === 'exact' ? '₹' : '%';
  const placeholder = kind === 'exact' ? '0.00' : '0';

  return (
    <div className="share-rows">
      {members.map((member) => {
        const inputId = `${kind}-share-${member.id}`;
        const errorId = `${kind}-share-error-${member.id}`;
        const shareError = shareErrors?.[member.id];
        return (
          <div key={member.id} className="share-row">
            <label htmlFor={inputId}>
              {member.name} ({unit})
            </label>
            <input
              id={inputId}
              type="text"
              inputMode="decimal"
              className="input"
              placeholder={placeholder}
              value={shares[member.id] ?? ''}
              aria-invalid={shareError !== undefined}
              aria-describedby={shareError !== undefined ? errorId : undefined}
              onChange={(event) => onChange(member.id, event.target.value)}
            />
            {shareError !== undefined && (
              <p id={errorId} className="field-error" role="alert">
                {shareError}
              </p>
            )}
          </div>
        );
      })}
    </div>
  );
}
