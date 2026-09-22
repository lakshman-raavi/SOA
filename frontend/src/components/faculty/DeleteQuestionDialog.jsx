import ConfirmDialog from '../common/ConfirmDialog';

const DeleteQuestionDialog = ({ isOpen, onConfirm, onCancel, isDeleting }) => {
    return (
        <ConfirmDialog
            isOpen={isOpen}
            title="Delete Question?"
            message={
                <div>
                    <p>Are you sure you want to delete this question?</p>
                    <br />
                    <p className="text-secondary">This action may not be reversible.</p>
                    {isDeleting && <p style={{ marginTop: '1rem', fontWeight: 'bold' }}>Deleting...</p>}
                </div>
            }
            onConfirm={onConfirm}
            onCancel={onCancel}
        />
    );
};

export default DeleteQuestionDialog;
