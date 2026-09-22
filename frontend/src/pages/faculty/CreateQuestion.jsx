import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { examService } from '../../services/examService';
import PageHeader from '../../components/layout/PageHeader';
import QuestionForm from '../../components/faculty/QuestionForm';
import { validateQuestionForm } from '../../utils/formValidation';

const EMPTY_FORM = {
    questionText: '',
    optionA: '',
    optionB: '',
    optionC: '',
    optionD: '',
    correctAnswer: '',
    marks: '',
};

const CreateQuestion = () => {
    const { examId } = useParams();
    const navigate = useNavigate();
    const [formData, setFormData] = useState(EMPTY_FORM);
    const [errors, setErrors] = useState({});
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
        if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const validationErrors = validateQuestionForm(formData);
        if (Object.keys(validationErrors).length > 0) {
            setErrors(validationErrors);
            return;
        }

        setIsSubmitting(true);
        setErrors({});
        try {
            const payload = {
                questionText: formData.questionText.trim(),
                optionA: formData.optionA.trim(),
                optionB: formData.optionB.trim(),
                optionC: formData.optionC.trim(),
                optionD: formData.optionD.trim(),
                correctAnswer: formData.correctAnswer,
                marks: parseInt(formData.marks, 10),
            };
            await examService.createQuestion(examId, payload);
            navigate(`/faculty/exams/${examId}/questions`);
        } catch (err) {
            const status = err.response?.status;
            const msg = err.response?.data?.message
                || (status === 403 ? 'You do not have permission to add questions to this exam.' : null)
                || (status === 400 ? 'Invalid question data. Check all fields.' : null)
                || 'Failed to add question. Please try again.';
            setErrors({ form: msg });
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div>
            <PageHeader title="Add Question" />
            <QuestionForm
                formData={formData}
                errors={errors}
                onChange={handleChange}
                onSubmit={handleSubmit}
                onCancel={() => navigate(`/faculty/exams/${examId}/questions`)}
                isSubmitting={isSubmitting}
                submitLabel="Add Question"
            />
        </div>
    );
};

export default CreateQuestion;
