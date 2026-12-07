import { useContext, useEffect, useState } from 'react';
import { SurveyContext } from '../SurveyContext';
import { QUESTION_TYPES } from '../surveyReducer';
import styles from '../StudentWork.module.css';

// Individual answer option editor
function OptionEditor({
  questionId,
  option,
  optionIndex,
  optionCount,
  dispatch,
}) {
  const [workingOption, setWorkingOption] = useState(option);

  useEffect(() => {
    setWorkingOption(option);
  }, [option]);

  const handleSave = () => {
    if (!workingOption.trim()) return;

    dispatch({
      type: 'UPDATE_OPTION_TEXT',
      payload: {
        questionId,
        optionIndex,
        newText: workingOption.trim(),
      },
    });
  };

  const handleDelete = () => {
    dispatch({
      type: 'DELETE_OPTION_FROM_QUESTION',
      payload: {
        questionId,
        optionIndex,
      },
    });
  };

  return (
    <li className={styles['option-item']}>
      <input
        type="text"
        value={workingOption}
        onChange={(e) => setWorkingOption(e.target.value)}
        className={styles['option-input']}
      />

      <div className={styles['option-actions']}>
        <button
          type="button"
          className={styles['option-edit-btn']}
          onClick={handleSave}
          disabled={!workingOption.trim()}
        >
          Save
        </button>

        <button
          type="button"
          className={styles['option-delete-btn']}
          onClick={handleDelete}
          disabled={optionCount <= 2}
        >
          Delete
        </button>
      </div>
    </li>
  );
}

// Question Item Component
export function QuestionItem({ question }) {
  const { state, dispatch } = useContext(SurveyContext);

  const [workingText, setWorkingText] = useState(question.question);
  const [newOptionText, setNewOptionText] = useState('');

  const isEditing = state.ui.editingQuestionId === question.id;

  useEffect(() => {
    setWorkingText(question.question);
  }, [question.question]);

  // Helper function to convert type to title case
  const formatQuestionType = (type) => {
    return type
      .split('-')
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join('-');
  };

  // Start editing or cancel editing
  const handleEdit = () => {
    if (isEditing) {
      handleCancel();
    } else {
      setWorkingText(question.question);

      dispatch({
        type: 'SET_EDITING_QUESTION',
        payload: { questionId: question.id },
      });
    }
  };

  // Save question text
  const handleSave = () => {
    if (!workingText.trim()) return;

    dispatch({
      type: 'UPDATE_QUESTION_TEXT',
      payload: {
        id: question.id,
        newText: workingText.trim(),
      },
    });

    dispatch({
      type: 'SET_EDITING_QUESTION',
      payload: { questionId: null },
    });
  };

  // Cancel editing
  const handleCancel = () => {
    setWorkingText(question.question);
    setNewOptionText('');

    dispatch({
      type: 'SET_EDITING_QUESTION',
      payload: { questionId: null },
    });
  };

  // Delete question
  const handleDelete = () => {
    const confirmed = window.confirm(
      'Are you sure you want to delete this question?'
    );

    if (confirmed) {
      dispatch({
        type: 'DELETE_QUESTION',
        payload: { id: question.id },
      });
    }
  };

  // Add an option to this multiple-choice question
  const handleAddOption = () => {
    if (!newOptionText.trim()) return;

    dispatch({
      type: 'ADD_OPTION_TO_QUESTION',
      payload: {
        questionId: question.id,
        optionText: newOptionText.trim(),
      },
    });

    setNewOptionText('');
  };

  return (
    <div className={styles['question-item']}>
      <div className={styles['question-header']}>
        <span className={styles['question-type']}>
          Question Type: {formatQuestionType(question.type)}
        </span>

        <div className={styles['question-actions']}>
          <button
            type="button"
            className={styles['edit-btn']}
            onClick={handleEdit}
          >
            {isEditing ? 'Cancel' : 'Edit'}
          </button>

          <button
            type="button"
            className={styles['delete-btn']}
            onClick={handleDelete}
          >
            Delete
          </button>
        </div>
      </div>

      <div className={styles['question-content']}>
        {isEditing ? (
          <div>
            <textarea
              value={workingText}
              onChange={(e) => setWorkingText(e.target.value)}
              className={styles['question-input']}
              rows={2}
            />

            <div className={styles['title-actions']}>
              <button
                type="button"
                className={styles['save-btn']}
                onClick={handleSave}
                disabled={!workingText.trim()}
              >
                Save
              </button>

              <button
                type="button"
                className={styles['cancel-btn']}
                onClick={handleCancel}
              >
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <h3>{question.question}</h3>
        )}
      </div>

      {question.type === QUESTION_TYPES.MULTIPLE_CHOICE && (
        <div className={styles['options-section']}>
          <h4>Answer Options:</h4>

          <ul>
            {question.options.map((option, index) =>
              isEditing ? (
                <OptionEditor
                  key={`${question.id}-${index}-${option}`}
                  questionId={question.id}
                  option={option}
                  optionIndex={index}
                  optionCount={question.options.length}
                  dispatch={dispatch}
                />
              ) : (
                <li key={index} className={styles['option-item']}>
                  <span className={styles['option-text']}>{option}</span>
                </li>
              )
            )}
          </ul>

          {isEditing && (
            <div className={styles['add-option']}>
              <input
                type="text"
                value={newOptionText}
                onChange={(e) => setNewOptionText(e.target.value)}
                placeholder="Enter a new option..."
                className={styles['option-input']}
                onKeyDown={(e) => e.key === 'Enter' && handleAddOption()}
              />

              <button
                type="button"
                className={styles['add-option-btn']}
                onClick={handleAddOption}
                disabled={!newOptionText.trim()}
              >
                + Add Option
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
