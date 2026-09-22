// Reusable question form used by both CreateQuestion and EditQuestion.
// Props: formData, errors, onChange, onSubmit, onCancel, isSubmitting, submitLabel
const QuestionForm = ({ formData, errors, onChange, onSubmit, onCancel, isSubmitting, submitLabel = 'Save' }) => {
    return (
        <form onSubmit={onSubmit} noValidate>
            <div className="card" style={{ maxWidth: '680px', margin: '0 auto' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>

                    <div>
                        <label htmlFor="questionText" style={{ display: 'block', fontWeight: '600', marginBottom: '0.35rem' }}>
                            Question <span style={{ color: 'var(--error-color)' }}>*</span>
                        </label>
                        <textarea
                            id="questionText"
                            name="questionText"
                            className="input-field"
                            rows={3}
                            value={formData.questionText}
                            onChange={onChange}
                            placeholder="Enter the question text"
                            disabled={isSubmitting}
                            style={{ resize: 'vertical' }}
                        />
                        {errors.questionText && <p style={{ color: 'var(--error-color)', fontSize: '0.85rem', marginTop: '0.25rem' }}>{errors.questionText}</p>}
                    </div>

                    {['A', 'B', 'C', 'D'].map(opt => {
                        const fieldName = `option${opt}`;
                        return (
                            <div key={opt}>
                                <label htmlFor={fieldName} style={{ display: 'block', fontWeight: '600', marginBottom: '0.35rem' }}>
                                    Option {opt} <span style={{ color: 'var(--error-color)' }}>*</span>
                                </label>
                                <input
                                    id={fieldName}
                                    name={fieldName}
                                    type="text"
                                    className="input-field"
                                    value={formData[fieldName]}
                                    onChange={onChange}
                                    placeholder={`Enter option ${opt}`}
                                    disabled={isSubmitting}
                                />
                                {errors[fieldName] && <p style={{ color: 'var(--error-color)', fontSize: '0.85rem', marginTop: '0.25rem' }}>{errors[fieldName]}</p>}
                            </div>
                        );
                    })}

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                        <div>
                            <label htmlFor="correctAnswer" style={{ display: 'block', fontWeight: '600', marginBottom: '0.35rem' }}>
                                Correct Answer <span style={{ color: 'var(--error-color)' }}>*</span>
                            </label>
                            <select
                                id="correctAnswer"
                                name="correctAnswer"
                                className="input-field"
                                value={formData.correctAnswer}
                                onChange={onChange}
                                disabled={isSubmitting}
                            >
                                <option value="">-- Select --</option>
                                <option value="A">A</option>
                                <option value="B">B</option>
                                <option value="C">C</option>
                                <option value="D">D</option>
                            </select>
                            {errors.correctAnswer && <p style={{ color: 'var(--error-color)', fontSize: '0.85rem', marginTop: '0.25rem' }}>{errors.correctAnswer}</p>}
                        </div>

                        <div>
                            <label htmlFor="marks" style={{ display: 'block', fontWeight: '600', marginBottom: '0.35rem' }}>
                                Marks <span style={{ color: 'var(--error-color)' }}>*</span>
                            </label>
                            <input
                                id="marks"
                                name="marks"
                                type="number"
                                min="1"
                                className="input-field"
                                value={formData.marks}
                                onChange={onChange}
                                placeholder="5"
                                disabled={isSubmitting}
                            />
                            {errors.marks && <p style={{ color: 'var(--error-color)', fontSize: '0.85rem', marginTop: '0.25rem' }}>{errors.marks}</p>}
                        </div>
                    </div>

                    {errors.form && (
                        <div style={{ padding: '0.75rem', background: '#fee2e2', borderRadius: '6px', color: 'var(--error-color)' }}>
                            {errors.form}
                        </div>
                    )}

                    <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end', paddingTop: '0.5rem' }}>
                        <button type="button" className="btn btn-secondary" onClick={onCancel} disabled={isSubmitting}>
                            Cancel
                        </button>
                        <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
                            {isSubmitting ? 'Saving...' : submitLabel}
                        </button>
                    </div>
                </div>
            </div>
        </form>
    );
};

export default QuestionForm;
