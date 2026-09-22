import ConfirmDialog from '../common/ConfirmDialog';

const PublishExamDialog = ({ isOpen, onConfirm, onCancel, isPublishing }) => {
    return (
        <ConfirmDialog
            isOpen={isOpen}
            title="Publish Exam?"
            message={
                <div>
                    <p>Once published, the exam will be visible to students.</p>
                    <br />
                    <p className="text-secondary">
                        Please verify the exam details and questions before publishing.
                    </p>
                    {isPublishing && <p style={{ marginTop: '1rem', fontWeight: 'bold' }}>Publishing...</p>}
                </div>
            }
            onConfirm={onConfirm}
            onCancel={onCancel}
        />
    );
};

export default PublishExamDialog;
