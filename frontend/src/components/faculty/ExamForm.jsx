// Shared form for Create and Edit exam.
// Props: formData, errors, onChange, onSubmit, onCancel, isSubmitting, submitLabel
const ExamForm = ({ formData, errors, onChange, onSubmit, onCancel, isSubmitting, submitLabel = 'Save' }) => {
    return (
        <form onSubmit={onSubmit} noValidate>
            <div className="card" style={{ maxWidth: '640px', margin: '0 auto' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>

                    <div>
                        <label htmlFor="title" style={{ display: 'block', fontWeight: '600', marginBottom: '0.35rem' }}>
                            Exam Title <span style={{ color: 'var(--error-color)' }}>*</span>
                        </label>
                        <input
                            id="title"
                            name="title"
                            type="text"
                            className="input-field"
                            value={formData.title}
                            onChange={onChange}
                            placeholder="e.g. Java Programming Midterm"
                            disabled={isSubmitting}
                        />
                        {errors.title && <p style={{ color: 'var(--error-color)', fontSize: '0.85rem', marginTop: '0.25rem' }}>{errors.title}</p>}
                    </div>

                    <div>
                        <label htmlFor="description" style={{ display: 'block', fontWeight: '600', marginBottom: '0.35rem' }}>
                            Description
                        </label>
                        <textarea
                            id="description"
                            name="description"
                            className="input-field"
                            rows={3}
                            value={formData.description}
                            onChange={onChange}
                            placeholder="Briefly describe the exam scope"
                            disabled={isSubmitting}
                            style={{ resize: 'vertical' }}
                        />
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                        <div>
                            <label htmlFor="duration" style={{ display: 'block', fontWeight: '600', marginBottom: '0.35rem' }}>
                                Duration (minutes) <span style={{ color: 'var(--error-color)' }}>*</span>
                            </label>
                            <input
                                id="duration"
                                name="duration"
                                type="number"
                                min="1"
                                className="input-field"
                                value={formData.duration}
                                onChange={onChange}
                                placeholder="60"
                                disabled={isSubmitting}
                            />
                            {errors.duration && <p style={{ color: 'var(--error-color)', fontSize: '0.85rem', marginTop: '0.25rem' }}>{errors.duration}</p>}
                        </div>

                        <div>
                            <label htmlFor="totalMarks" style={{ display: 'block', fontWeight: '600', marginBottom: '0.35rem' }}>
                                Total Marks <span style={{ color: 'var(--error-color)' }}>*</span>
                            </label>
                            <input
                                id="totalMarks"
                                name="totalMarks"
                                type="number"
                                min="1"
                                className="input-field"
                                value={formData.totalMarks}
                                onChange={onChange}
                                placeholder="100"
                                disabled={isSubmitting}
                            />
                            {errors.totalMarks && <p style={{ color: 'var(--error-color)', fontSize: '0.85rem', marginTop: '0.25rem' }}>{errors.totalMarks}</p>}
                        </div>
                    </div>

                    <div>
                        <label htmlFor="startTime" style={{ display: 'block', fontWeight: '600', marginBottom: '0.35rem' }}>
                            Start Time <span style={{ color: 'var(--error-color)' }}>*</span>
                        </label>
                        <input
                            id="startTime"
                            name="startTime"
                            type="datetime-local"
                            className="input-field"
                            value={formData.startTime}
                            onChange={onChange}
                            disabled={isSubmitting}
                        />
                        {errors.startTime && <p style={{ color: 'var(--error-color)', fontSize: '0.85rem', marginTop: '0.25rem' }}>{errors.startTime}</p>}
                    </div>

                    <div>
                        <label htmlFor="endTime" style={{ display: 'block', fontWeight: '600', marginBottom: '0.35rem' }}>
                            End Time <span style={{ color: 'var(--error-color)' }}>*</span>
                        </label>
                        <input
                            id="endTime"
                            name="endTime"
                            type="datetime-local"
                            className="input-field"
                            value={formData.endTime}
                            onChange={onChange}
                            disabled={isSubmitting}
                        />
                        {errors.endTime && <p style={{ color: 'var(--error-color)', fontSize: '0.85rem', marginTop: '0.25rem' }}>{errors.endTime}</p>}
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

export default ExamForm;
