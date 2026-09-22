import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { examService } from '../../services/examService';
import PageHeader from '../../components/layout/PageHeader';
import QuestionForm from '../../components/faculty/QuestionForm';
import { validateQuestionForm } from '../../utils/formValidation';

const EditQuestion = () => {
    const { examId, questionId } = useParams();
    const navigate = useNavigate();
    const [formData, setFormData] = useState(null);
    const [errors, setErrors] = useState({});
    const [loading, setLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        const load = async () => {
            try {
                // Load all questions for this exam and find the one we need.
                const questions = await examService.getQuestionsForFaculty(examId);
                const q = questions.find(q => q.questionId === parseInt(questionId, 10));
                if (!q) {
                    setErrors({ form: 'Question not found.' });
                    setFormData({});
                } else {
                    setFormData({
                        questionText: q.questionText || '',
                        optionA: q.optionA || '',
                        optionB: q.optionB || '',
                        optionC: q.optionC || '',
                        optionD: q.optionD || '',
                        correctAnswer: q.correctAnswer || '',
                        marks: q.marks?.toString() || '',
                    });
                }
            } catch (err) {
                setErrors({ form: err.response?.data?.message || 'Failed to load question data.' });
                setFormData({});
            } finally {
                setLoading(false);
            }
        };
        load();
    }, [examId, questionId]);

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
            await examService.updateQuestion(questionId, payload);
            navigate(`/faculty/exams/${examId}/questions`);
        } catch (err) {
            const status = err.response?.status;
            const msg = err.response?.data?.message
                || (status === 403 ? 'You do not have permission to edit this question.' : null)
                || (status === 409 ? 'This question cannot be modified in the current exam state.' : null)
                || 'Failed to save question. Please try again.';
            setErrors({ form: msg });
        } finally {
            setIsSubmitting(false);
        }
    };

    if (loading) return <div className="text-center mt-4">Loading question...</div>;

    return (
        <div>
            <PageHeader title="Edit Question" />
            {formData && (
                <QuestionForm
                    formData={formData}
                    errors={errors}
                    onChange={handleChange}
                    onSubmit={handleSubmit}
                    onCancel={() => navigate(`/faculty/exams/${examId}/questions`)}
                    isSubmitting={isSubmitting}
                    submitLabel="Save Changes"
                />
            )}
        </div>
    );
};

export default EditQuestion;
