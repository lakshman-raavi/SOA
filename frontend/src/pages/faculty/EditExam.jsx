import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { examService } from '../../services/examService';
import PageHeader from '../../components/layout/PageHeader';
import ExamForm from '../../components/faculty/ExamForm';
import { validateExamForm, toInputDateTime } from '../../utils/formValidation';

const EditExam = () => {
    const { examId } = useParams();
    const navigate = useNavigate();
    const [formData, setFormData] = useState(null);
    const [errors, setErrors] = useState({});
    const [loading, setLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        const load = async () => {
            try {
                const exam = await examService.getExamById(examId);
                setFormData({
                    title: exam.title || '',
                    description: exam.description || '',
                    duration: exam.duration?.toString() || '',
                    totalMarks: exam.totalMarks?.toString() || '',
                    startTime: toInputDateTime(exam.startTime),
                    endTime: toInputDateTime(exam.endTime),
                });
            } catch (err) {
                setErrors({ form: err.response?.data?.message || 'Failed to load exam data.' });
                setFormData({});
            } finally {
                setLoading(false);
            }
        };
        load();
    }, [examId]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
        if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const validationErrors = validateExamForm(formData);
        if (Object.keys(validationErrors).length > 0) {
            setErrors(validationErrors);
            return;
        }

        setIsSubmitting(true);
        setErrors({});

        try {
            const payload = {
                title: formData.title.trim(),
                description: formData.description.trim(),
                duration: parseInt(formData.duration, 10),
                totalMarks: parseInt(formData.totalMarks, 10),
                startTime: formData.startTime.length === 16 ? formData.startTime + ':00' : formData.startTime,
                endTime: formData.endTime.length === 16 ? formData.endTime + ':00' : formData.endTime,
            };

            await examService.updateExam(examId, payload);
            navigate(`/faculty/exams/${examId}`);
        } catch (err) {
            const status = err.response?.status;
            const msg = err.response?.data?.message
                || (status === 403 ? 'You do not have permission to edit this exam.' : null)
                || (status === 409 ? 'This exam cannot be modified in its current state.' : null)
                || 'Failed to save changes. Please try again.';
            setErrors({ form: msg });
        } finally {
            setIsSubmitting(false);
        }
    };

    if (loading) return <div className="text-center mt-4">Loading exam data...</div>;

    return (
        <div>
            <PageHeader title="Edit Examination" />
            {formData && (
                <ExamForm
                    formData={formData}
                    errors={errors}
                    onChange={handleChange}
                    onSubmit={handleSubmit}
                    onCancel={() => navigate(`/faculty/exams/${examId}`)}
                    isSubmitting={isSubmitting}
                    submitLabel="Save Changes"
                />
            )}
        </div>
    );
};

export default EditExam;
