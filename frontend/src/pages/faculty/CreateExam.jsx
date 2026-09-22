import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { examService } from '../../services/examService';
import PageHeader from '../../components/layout/PageHeader';
import ExamForm from '../../components/faculty/ExamForm';
import { validateExamForm } from '../../utils/formValidation';

const EMPTY_FORM = {
    title: '',
    description: '',
    duration: '',
    totalMarks: '',
    startTime: '',
    endTime: '',
};

const CreateExam = () => {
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
        const validationErrors = validateExamForm(formData);
        if (Object.keys(validationErrors).length > 0) {
            setErrors(validationErrors);
            return;
        }

        setIsSubmitting(true);
        setErrors({});

        try {
            // Backend expects LocalDateTime — send ISO string without timezone offset
            const payload = {
                title: formData.title.trim(),
                description: formData.description.trim(),
                duration: parseInt(formData.duration, 10),
                totalMarks: parseInt(formData.totalMarks, 10),
                startTime: formData.startTime.length === 16 ? formData.startTime + ':00' : formData.startTime,
                endTime: formData.endTime.length === 16 ? formData.endTime + ':00' : formData.endTime,
            };

            const created = await examService.createExam(payload);
            navigate(`/faculty/exams/${created.examId}/questions`);
        } catch (err) {
            const msg = err.response?.data?.message
                || (err.response?.status === 400 ? 'Invalid form data. Check all fields.' : null)
                || 'Failed to create exam. Please try again.';
            setErrors({ form: msg });
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div>
            <PageHeader title="Create New Examination" />
            <ExamForm
                formData={formData}
                errors={errors}
                onChange={handleChange}
                onSubmit={handleSubmit}
                onCancel={() => navigate('/faculty/exams')}
                isSubmitting={isSubmitting}
                submitLabel="Create Exam"
            />
        </div>
    );
};

export default CreateExam;
