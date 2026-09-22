import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// Layout
import MainLayout from '../components/layout/MainLayout';

// Routes Wrappers
import ProtectedRoute from './ProtectedRoute';
import RoleRoute from './RoleRoute';

// Pages
import Login from '../pages/auth/Login';
import Register from '../pages/auth/Register';
import StudentDashboard from '../pages/student/StudentDashboard';
import AvailableExams from '../pages/student/AvailableExams';
import RegisteredExams from '../pages/student/RegisteredExams';
import ExamDetails from '../pages/student/ExamDetails';
import TakeExam from '../pages/student/TakeExam';
import Submission from '../pages/student/Submission';
import MyResults from '../pages/student/MyResults';
import ResultDetails from '../pages/student/ResultDetails';
import StudentProfile from '../pages/student/StudentProfile';
import FacultyDashboard from '../pages/faculty/FacultyDashboard';
import FacultyExams from '../pages/faculty/FacultyExams';
import CreateExam from '../pages/faculty/CreateExam';
import EditExam from '../pages/faculty/EditExam';
import FacultyExamDetails from '../pages/faculty/FacultyExamDetails';
import QuestionManagement from '../pages/faculty/QuestionManagement';
import CreateQuestion from '../pages/faculty/CreateQuestion';
import EditQuestion from '../pages/faculty/EditQuestion';
import ExamStudents from '../pages/faculty/ExamStudents';
import ExamResults from '../pages/faculty/ExamResults';
import FacultyProfile from '../pages/faculty/FacultyProfile';
import AdminDashboard from '../pages/admin/AdminDashboard';
import UserManagement from '../pages/admin/UserManagement';
import CreateUser from '../pages/admin/CreateUser';
import AdminExams from '../pages/admin/AdminExams';
import AdminExamDetails from '../pages/admin/AdminExamDetails';
import AdminResults from '../pages/admin/AdminResults';
import AdminResultDetails from '../pages/admin/AdminResultDetails';
import AdminProfile from '../pages/admin/AdminProfile';
import NotFound from '../pages/NotFound';
import Unauthorized from '../pages/Unauthorized';

const AppRoutes = () => {
    const { user, isAuthenticated } = useAuth();

    const getHomeRedirect = () => {
        if (!isAuthenticated) return "/login";
        switch (user?.role) {
            case 'ADMIN': return "/admin";
            case 'FACULTY': return "/faculty";
            case 'STUDENT': return "/student";
            default: return "/login";
        }
    };

    return (
        <MainLayout>
            <Routes>
                {/* Public Routes */}
                <Route path="/" element={<Navigate to={getHomeRedirect()} replace />} />
                <Route path="/login" element={isAuthenticated ? <Navigate to={getHomeRedirect()} replace /> : <Login />} />
                <Route path="/register" element={isAuthenticated ? <Navigate to={getHomeRedirect()} replace /> : <Register />} />

                {/* Protected Routes */}
                <Route element={<ProtectedRoute />}>
                    {/* Admin Routes */}
                    <Route element={<RoleRoute allowedRoles={['ADMIN']} />}>
                        <Route path="/admin" element={<AdminDashboard />} />
                        <Route path="/admin/dashboard" element={<AdminDashboard />} />
                        <Route path="/admin/users" element={<UserManagement />} />
                        <Route path="/admin/users/create" element={<CreateUser />} />
                        <Route path="/admin/exams" element={<AdminExams />} />
                        <Route path="/admin/exams/:examId" element={<AdminExamDetails />} />
                        <Route path="/admin/results" element={<AdminResults />} />
                        <Route path="/admin/results/:submissionId" element={<AdminResultDetails />} />
                        <Route path="/admin/profile" element={<AdminProfile />} />
                    </Route>

                    {/* Faculty Routes */}
                    <Route element={<RoleRoute allowedRoles={['FACULTY']} />}>
                        <Route path="/faculty" element={<FacultyDashboard />} />
                        <Route path="/faculty/dashboard" element={<FacultyDashboard />} />
                        <Route path="/faculty/exams" element={<FacultyExams />} />
                        <Route path="/faculty/exams/create" element={<CreateExam />} />
                        <Route path="/faculty/exams/:examId" element={<FacultyExamDetails />} />
                        <Route path="/faculty/exams/:examId/edit" element={<EditExam />} />
                        <Route path="/faculty/exams/:examId/questions" element={<QuestionManagement />} />
                        <Route path="/faculty/exams/:examId/questions/create" element={<CreateQuestion />} />
                        <Route path="/faculty/exams/:examId/questions/:questionId/edit" element={<EditQuestion />} />
                        <Route path="/faculty/exams/:examId/students" element={<ExamStudents />} />
                        <Route path="/faculty/exams/:examId/results" element={<ExamResults />} />
                        <Route path="/faculty/profile" element={<FacultyProfile />} />
                    </Route>

                    {/* Student Routes */}
                    <Route element={<RoleRoute allowedRoles={['STUDENT']} />}>
                        <Route path="/student" element={<StudentDashboard />} />
                        <Route path="/student/exams" element={<AvailableExams />} />
                        <Route path="/student/exams/:examId" element={<ExamDetails />} />
                        <Route path="/student/my-exams" element={<RegisteredExams />} />
                        <Route path="/student/exams/:examId/take" element={<TakeExam />} />
                        <Route path="/student/submissions/:submissionId" element={<Submission />} />
                        <Route path="/student/results" element={<MyResults />} />
                        <Route path="/student/results/:submissionId" element={<ResultDetails />} />
                        <Route path="/student/profile" element={<StudentProfile />} />
                    </Route>
                </Route>

                {/* Unauthorized */}
                <Route path="/unauthorized" element={<Unauthorized />} />

                {/* Catch All */}
                <Route path="*" element={<NotFound />} />
            </Routes>
        </MainLayout>
    );
};

export default AppRoutes;
