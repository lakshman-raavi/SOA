import { Link } from 'react-router-dom';

// Faculty-side question card that shows correctAnswer
const QuestionCard = ({ question, index, examId, onDelete }) => {
    const optionStyle = (key) => ({
        padding: '0.4rem 0.75rem',
        borderRadius: '4px',
        marginBottom: '0.35rem',
        background: question.correctAnswer === key ? '#d1fae5' : 'var(--bg-color)',
        fontWeight: question.correctAnswer === key ? '600' : 'normal',
        display: 'flex',
        alignItems: 'center',
        gap: '0.5rem',
    });

    return (
        <div className="card" style={{ marginBottom: '1rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1rem' }}>
                <p style={{ fontWeight: '600', margin: 0 }}>Q{index + 1}. {question.questionText}</p>
                <div style={{ display: 'flex', gap: '0.5rem', flexShrink: 0 }}>
                    <Link
                        to={`/faculty/exams/${examId}/questions/${question.questionId}/edit`}
                        className="btn btn-secondary btn-sm"
                    >
                        Edit
                    </Link>
                    <button className="btn btn-danger btn-sm" onClick={() => onDelete(question)}>
                        Delete
                    </button>
                </div>
            </div>

            <div className="mt-4">
                {['A', 'B', 'C', 'D'].map(key => (
                    <div key={key} style={optionStyle(key)}>
                        <strong>{key}.</strong>
                        <span>{question[`option${key}`]}</span>
                        {question.correctAnswer === key && (
                            <span style={{ marginLeft: 'auto', color: '#065f46', fontSize: '0.85rem' }}>✓ Correct</span>
                        )}
                    </div>
                ))}
            </div>

            <p className="mt-4 text-secondary" style={{ fontSize: '0.875rem' }}>Marks: {question.marks}</p>
        </div>
    );
};

export default QuestionCard;
