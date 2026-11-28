import { SplitPreviewer } from '../logic/split/SplitPreviewer';
import type { ExpenseFormValues, FormErrors } from '../models/expenseForm';
import type { Member } from '../models/member';
import type { SplitType } from '../models/split';
import { ShareInputs } from './ShareInputs';

const SPLIT_OPTIONS: ReadonlyArray<{ value: SplitType; label: string }> = [
  { value: 'equal', label: 'Equally' },
  { value: 'exact', label: 'Exact amounts' },
  { value: 'percent', label: 'Percentages' },
];

const splitPreviewer = new SplitPreviewer();

interface SplitFieldsetProps {
  members: readonly Member[];
  values: ExpenseFormValues;
  errors: FormErrors;
  onSplitTypeChange: (splitType: SplitType) => void;
  onToggleEqualMember: (memberId: string) => void;
  onSelectAllEqual: () => void;
  onClearEqual: () => void;
  onShareChange: (kind: 'exactShares' | 'percentShares', memberId: string, text: string) => void;
}

export function SplitFieldset({
  members,
  values,
  errors,
  onSplitTypeChange,
  onToggleEqualMember,
  onSelectAllEqual,
  onClearEqual,
  onShareChange,
}: SplitFieldsetProps) {
  const preview = splitPreviewer.preview(
    values,
    members.map((member) => member.id),
  );

  return (
    <fieldset className="split-fieldset">
      <legend>Split</legend>

      <div className="split-type-group" role="radiogroup" aria-label="Split type">
        {SPLIT_OPTIONS.map((option) => (
          <label
            key={option.value}
            className={`radio-option ${values.splitType === option.value ? 'radio-option--active' : ''}`}
          >
            <input
              type="radio"
              name="splitType"
              value={option.value}
              checked={values.splitType === option.value}
              onChange={() => onSplitTypeChange(option.value)}
            />
            <span>{option.label}</span>
          </label>
        ))}
      </div>

      <div className={`split-preview split-preview--${preview.tone}`}>{preview.text}</div>

      {values.splitType === 'equal' && (
        <>
          <div className="split-quick-actions">
            <button type="button" className="btn btn-sm" onClick={onSelectAllEqual}>
              Select all
            </button>
            <button type="button" className="btn btn-sm" onClick={onClearEqual}>
              Clear all
            </button>
          </div>
          <div className="checkbox-list">
            {members.map((member) => (
              <label key={member.id} className="checkbox-option">
                <input
                  type="checkbox"
                  checked={values.equalMemberIds.includes(member.id)}
                  onChange={() => onToggleEqualMember(member.id)}
                />
                <span>{member.name}</span>
              </label>
            ))}
          </div>
        </>
      )}

      {values.splitType === 'exact' && (
        <ShareInputs
          kind="exact"
          members={members}
          shares={values.exactShares}
          shareErrors={errors.shares}
          onChange={(memberId, text) => onShareChange('exactShares', memberId, text)}
        />
      )}

      {values.splitType === 'percent' && (
        <ShareInputs
          kind="percent"
          members={members}
          shares={values.percentShares}
          shareErrors={errors.shares}
          onChange={(memberId, text) => onShareChange('percentShares', memberId, text)}
        />
      )}

      {errors.split !== undefined && (
        <p className="field-error" role="alert">
          {errors.split}
        </p>
      )}
    </fieldset>
  );
}
