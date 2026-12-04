import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { createBrowserRouter, Navigate, RouterProvider } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import './index.css';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './routes/ProtectedRoute';
import GuestRoute from './routes/GuestRoute';
import HomePage from './pages/public/HomePage.jsx';
import LoginPage from './pages/public/LoginPage.jsx';
import SignUpPage from './pages/public/SignUpPage.jsx';
import CoursesPage from './pages/public/CoursesPage.jsx';
import CourseDetailPage from './pages/public/CourseDetailPage.jsx';
import StudentDashboard from './pages/student/StudentDashboard.jsx';
import StudentCourse from './pages/student/StudentCourse.jsx';
import StudentLearn from './pages/student/StudentLearn.jsx';
import StudentProfile from './pages/student/StudentProfile.jsx';
import EnrollmentConfirmationPage from './pages/student/EnrollmentConfirmationPage.jsx';
import StudentEnrollmentsPage from './pages/student/StudentEnrollmentsPage.jsx';
import StudentLayout from './components/layout/StudentLayout.jsx';
import StudentProgress from './pages/student/StudentProgress.jsx';
import AdminLayout from './components/layout/AdminLayout.jsx';
import AdminDashboard from './pages/admin/AdminDashboard.jsx';
import AdminCoursesPage from './pages/admin/AdminCoursesPage.jsx';
import AdminCourseFormPage from './pages/admin/AdminCourseFormPage.jsx';
import AdminEnrollmentsPage from './pages/admin/AdminEnrollmentsPage.jsx';
import AdminStudentsPage from './pages/admin/AdminStudentsPage.jsx';
import AdminStudentDetailPage from './pages/admin/AdminStudentDetailPage.jsx';
import AdminCreateStaffPage from './pages/admin/AdminCreateStaffPage.jsx';
import TeacherLayout from './components/layout/TeacherLayout.jsx';
import TeacherDashboard from './pages/teacher/TeacherDashboard.jsx';
import TeacherCourseStudentsPage from './pages/teacher/TeacherCourseStudentsPage.jsx';
import TeacherProfilePage from './pages/teacher/TeacherProfilePage.jsx';
import TeacherCreateCourse from './pages/teacher/TeacherCreateCourse.jsx';
import TeacherEditCourse from './pages/teacher/TeacherEditCourse.jsx';
import TeacherStudents from './pages/teacher/TeacherStudents.jsx';
import TeacherCourses from './pages/teacher/TeacherCourses.jsx';
import TeacherCourseModules from './pages/teacher/TeacherCourseModules.jsx';
import TeacherCreateModule from './pages/teacher/TeacherCreateModule.jsx';
import HomeLayout from './pages/public/HomeLayout.jsx';
import ForgotPasswordPage from './pages/public/ForgetPasswordPage.jsx';
import ResetPasswordPage from './pages/public/ResetPasswordPage.jsx';
const router = createBrowserRouter([

  {
    element: <HomeLayout />,
    children: [
      {
        path: '/',
        element: <HomePage />,
      },
      {
        path: '/courses',
        element: <CoursesPage />,
      },
      {
        path: '/courses/:id',
        element: <CourseDetailPage />,
      },
      // Note: If you want the Navbar on the Login/Signup pages too, 
      // you can move the GuestRoute block inside these children.
    ],
  },
  // {
  //   path: '/',
  //   element: <HomePage />,
  // },
  // {
  //   path: '/courses',
  //   element: <CoursesPage />,
  // },
  // {
  //   path: '/courses/:id',
  //   element: <CourseDetailPage />,
  // },
  {
    element: <GuestRoute />,
    children: [
      { path: '/login', element: <LoginPage /> },
      { path: '/signup', element: <SignUpPage /> },
      { path: '/forgot-password', element: <ForgotPasswordPage /> },
      { path: '/reset-password', element: <ResetPasswordPage /> },
    ],
  },
  {
    element: <ProtectedRoute allowedRoles={['student']} />,
    children: [
      {
        path: '/student',
        element: <StudentLayout />,
        children: [
          { index: true, element: <Navigate to="dashboard" replace /> },
          { path: 'dashboard', element: <StudentDashboard /> },
          { path: 'profile', element: <StudentProfile /> },
          { path: 'courses', element: <StudentCourse />,
            // children:[ {
              //   path: 'browse', element: <CoursesPage />
              // }
              // ]
            },
            {path: 'courses/:id', element: <StudentLearn />},
            {path: 'progress', element: <StudentProgress />},
           {path: 'courses/browse', element: <CoursesPage />},
          { path: 'enrollments', element: <StudentEnrollmentsPage /> },
          { path: 'enrollments/:id', element: <EnrollmentConfirmationPage /> },
        ],
      },
    ],
  },
  {
    element: <ProtectedRoute allowedRoles={['admin']} />,
    children: [
      {
        path: '/admin',
        element: <AdminLayout />,
        children: [
          { index: true, element: <AdminDashboard /> },
          { path: 'courses', element: <AdminCoursesPage /> },
          { path: 'courses/new', element: <AdminCourseFormPage /> },
          { path: 'courses/:id/edit', element: <AdminCourseFormPage /> },
          { path: 'courses/:id/modules', element: <TeacherCourseModules /> },
          { path: 'enrollments', element: <AdminEnrollmentsPage /> },
          { path: 'students', element: <AdminStudentsPage /> },
          { path: 'students/:id', element: <AdminStudentDetailPage /> },
          { path: 'users/new', element: <AdminCreateStaffPage /> },
        ],
      },
    ],
  },
  {
    element: <ProtectedRoute allowedRoles={['teacher']} />,
    children: [
      {
        path: '/teacher',
        element: <TeacherLayout />,
        children: [
          { index: true, element: <TeacherDashboard /> },
          { path: 'courses/:id', element: <TeacherCourseStudentsPage /> },
           { path: 'courses/new', element: <TeacherCreateCourse /> },
           { path: 'courses/:id/edit', element: <TeacherEditCourse /> },
           { path: 'my-students', element: <TeacherStudents /> },
           { path: 'courses', element: <TeacherCourses /> },
           { path: 'courses/modules/:id/*', element: <TeacherCourseModules /> },
          { path: 'profile', element: <TeacherProfilePage /> },
           { path: 'courses/modules/:id/new', element: <TeacherCreateModule /> },
        ],
      },
    ],
  },
  {
    path: '*',
    element: <Navigate to="/" replace />,
  },
]);

// const queryClient = new QueryClient();
const queryClient = new QueryClient({
    defaultOptions: {
        queries: {
            staleTime: 30_000,
            refetchOnWindowFocus: false,
            retry: 1,
        },
    },
});

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <RouterProvider router={router} />
      </AuthProvider>
    </QueryClientProvider>
  </StrictMode>
);
