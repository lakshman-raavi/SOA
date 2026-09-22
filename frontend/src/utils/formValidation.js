// Shared validation for exam form fields.
// Returns an errors object. If empty, the form is valid.
export const validateExamForm = (formData) => {
    const errors = {};

    if (!formData.title || !formData.title.trim()) {
        errors.title = 'Title is required.';
    }

    const duration = parseInt(formData.duration, 10);
    if (!formData.duration || isNaN(duration) || duration < 1) {
        errors.duration = 'Duration must be a number greater than 0.';
    }

    const totalMarks = parseInt(formData.totalMarks, 10);
    if (!formData.totalMarks || isNaN(totalMarks) || totalMarks < 1) {
        errors.totalMarks = 'Total marks must be a number greater than 0.';
    }

    if (!formData.startTime) {
        errors.startTime = 'Start time is required.';
    }

    if (!formData.endTime) {
        errors.endTime = 'End time is required.';
    } else if (formData.startTime && new Date(formData.endTime) <= new Date(formData.startTime)) {
        errors.endTime = 'End time must be after start time.';
    }

    return errors;
};

// Shared validation for question form fields.
export const validateQuestionForm = (formData) => {
    const errors = {};

    if (!formData.questionText || !formData.questionText.trim()) {
        errors.questionText = 'Question text is required.';
    }
    if (!formData.optionA || !formData.optionA.trim()) errors.optionA = 'Option A is required.';
    if (!formData.optionB || !formData.optionB.trim()) errors.optionB = 'Option B is required.';
    if (!formData.optionC || !formData.optionC.trim()) errors.optionC = 'Option C is required.';
    if (!formData.optionD || !formData.optionD.trim()) errors.optionD = 'Option D is required.';

    if (!formData.correctAnswer) {
        errors.correctAnswer = 'Correct answer is required.';
    } else if (!['A', 'B', 'C', 'D'].includes(formData.correctAnswer)) {
        errors.correctAnswer = 'Correct answer must be A, B, C, or D.';
    }

    const marks = parseInt(formData.marks, 10);
    if (!formData.marks || isNaN(marks) || marks < 1) {
        errors.marks = 'Marks must be at least 1.';
    }

    return errors;
};

// Convert a LocalDateTime string from backend into a datetime-local input value.
// Backend sends: "2024-12-01T10:00:00" — input needs "2024-12-01T10:00"
export const toInputDateTime = (isoString) => {
    if (!isoString) return '';
    return isoString.slice(0, 16); // "YYYY-MM-DDTHH:MM"
};
