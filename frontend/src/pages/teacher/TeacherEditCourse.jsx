import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { getCourseByIdAPI, updateCourseAPI } from '../../api/course.api.js';
import Button from '../../components/common/Button';
import CourseForm from '../../components/courses/CourseForm';
import { courseToFormValues } from '../../components/courses/courseFormUtils';

const TeacherEditCourse = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [courseValues, setCourseValues] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let isMounted = true;

    const loadCourse = async () => {
      setIsLoading(true);
      setError('');

      try {
        const response = await getCourseByIdAPI(id);
        const course = response?.data?.data?.course || response?.data?.data || {};

        if (isMounted) {
          setCourseValues(courseToFormValues(course));
        }
      } catch (err) {
        if (isMounted) {
          setError(
            err?.response?.data?.message ||
              'Failed to load course details. Please try again.'
          );
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    loadCourse();

    return () => {
      isMounted = false;
    };
  }, [id]);

  const handleSubmit = async (payload) => {
    setIsSubmitting(true);
    setError('');

    try {
      await updateCourseAPI(id, payload);
      navigate('/teacher/courses');
    } catch (err) {
      setError(
        err?.response?.data?.message ||
          'Failed to save course. Please try again.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="p-6 max-w-4xl">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-lg font-semibold text-foreground">Edit Course</h1>
          <p className="text-sm text-muted-foreground">
            Update your course details and thumbnail.
          </p>
        </div>
        <Button variant="outline" onClick={() => navigate('/teacher/courses')}>
          Back to Courses
        </Button>
      </div>

      <CourseForm
        key={`${id}-${courseValues ? 'ready' : 'loading'}`}
        initialValues={courseValues || undefined}
        isLoading={isLoading}
        isSubmitting={isSubmitting}
        error={error}
        submitLabel="Save Course"
        cancelLabel="Cancel"
        onSubmit={handleSubmit}
        onCancel={() => navigate('/teacher/courses')}
      />
    </div>
  );
};

export default TeacherEditCourse;
