import AnswerOption from './AnswerOption';

const QuestionCard = ({ question, index, total, selectedAnswer, onAnswerSelect, saveStatus }) => {
    if (!question) return null;

    return (
        <div className="card" style={{ flex: 1 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                <h3 style={{ margin: 0 }}>Question {index + 1} of {total}</h3>
                <span className="text-secondary">Marks: {question.marks}</span>
            </div>
            
            <p style={{ fontSize: '1.1rem', marginBottom: '2rem' }}>{question.questionText}</p>
            
            <div style={{ display: 'flex', flexDirection: 'column' }}>
                <AnswerOption optionKey="A" label={question.optionA} isSelected={selectedAnswer === 'A'} onSelect={onAnswerSelect} />
                <AnswerOption optionKey="B" label={question.optionB} isSelected={selectedAnswer === 'B'} onSelect={onAnswerSelect} />
                <AnswerOption optionKey="C" label={question.optionC} isSelected={selectedAnswer === 'C'} onSelect={onAnswerSelect} />
                <AnswerOption optionKey="D" label={question.optionD} isSelected={selectedAnswer === 'D'} onSelect={onAnswerSelect} />
            </div>

            <div className="mt-4" style={{ minHeight: '24px', fontWeight: 'bold' }}>
                {saveStatus === 'saving' && <span className="text-secondary">Saving...</span>}
                {saveStatus === 'saved' && <span style={{ color: 'var(--success-color)' }}>✓ Answer saved</span>}
                {saveStatus === 'error' && <span style={{ color: 'var(--error-color)' }}>⚠ Save failed. Check connection.</span>}
            </div>
        </div>
    );
};

export default QuestionCard;
