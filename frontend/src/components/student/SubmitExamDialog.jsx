import ConfirmDialog from '../common/ConfirmDialog';

const SubmitExamDialog = ({ isOpen, answeredCount, total, onConfirm, onCancel, isSubmitting }) => {
    const unanswered = total - answeredCount;

    return (
        <ConfirmDialog
            isOpen={isOpen}
            title="Submit Exam?"
            message={
                <div>
                    <p>Answered: {answeredCount} / {total}</p>
                    <p>Unanswered: {unanswered}</p>
                    <br />
                    <p className="text-secondary">Once submitted, you cannot change your answers.</p>
                </div>
            }
            onConfirm={onConfirm}
            onCancel={onCancel}
        />
    );
};

export default SubmitExamDialog;
