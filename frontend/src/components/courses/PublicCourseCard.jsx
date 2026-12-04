import { useContext, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowUpRight, BookOpen, GraduationCap } from 'lucide-react';
import Button from '../common/Button';
import { AuthContext } from '../../context/AuthContext';

const getCourseInitials = (title) =>
  title
    ?.split(' ')
    .filter(Boolean)
    .map((word) => word[0])
    .join('')
    .toUpperCase()
    .slice(0, 2) || 'IC';

const formatFee = (value) => {
  if (value === null || value === undefined) {
    return 'N/A';
  }
  return `Rs ${value}`;
};

function PublicCourseCard({ course }) {
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);
  const [imageFailed, setImageFailed] = useState(false);
  const courseTitle = course?.title || 'Untitled course';
  const courseId = course?.id;
  const instructorName = course?.instructor_name || course?.instructor?.name || 'Instructor';
  const hasThumbnail = Boolean(course?.thumbnail_url) && !imageFailed;
  const canEdit = user?.role === 'teacher' &&
    String(user.id) === String(course?.instructor_id);

  return (
    <article className="group flex w-full max-w-[360px] flex-[1_1_300px] flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-sm transition duration-200 hover:-translate-y-1 hover:border-primary/30 hover:shadow-xl">
      <button
        type="button"
        disabled={!courseId}
        onClick={() => {
          if (courseId) {
            navigate(`/courses/${courseId}`);
          }
        }}
        aria-label={`View details for ${courseTitle}`}
        className="flex flex-1 flex-col text-left focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/15 disabled:opacity-60"
      >
      <div className="relative h-48 w-full shrink-0 overflow-hidden sm:h-52">
        {hasThumbnail ? (
          <img
            src={course.thumbnail_url}
            alt={courseTitle}
            onError={() => setImageFailed(true)}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="relative flex h-full w-full items-center justify-center overflow-hidden bg-gradient-to-br from-primary via-indigo-900 to-slate-950">
            <div aria-hidden="true" className="absolute -left-12 -top-20 h-56 w-56 rounded-full border border-white/10" />
            <div aria-hidden="true" className="absolute -bottom-28 -right-10 h-64 w-64 rounded-full border border-white/10" />
            <div aria-hidden="true" className="absolute inset-0 opacity-20 [background-image:radial-gradient(#fff_1px,transparent_1px)] [background-size:18px_18px]" />
            <div className="relative flex flex-col items-center gap-3 text-white">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-white/20 bg-white/10 shadow-lg backdrop-blur">
                <BookOpen className="h-7 w-7 text-accent" />
              </div>
              <span className="text-2xl font-bold tracking-[0.18em] text-white/90">
                {getCourseInitials(courseTitle)}
              </span>
            </div>
          </div>
        )}
        <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/35 to-transparent" />
        <span className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-black/25 px-3 py-1 text-xs font-medium text-white backdrop-blur">
          <GraduationCap className="h-3.5 w-3.5" />
          Course
        </span>
      </div>

      <div className="flex w-full flex-1 flex-col p-5">
        <div className="min-h-16">
          <h3 className="line-clamp-2 text-lg font-semibold leading-6 text-foreground transition-colors group-hover:text-primary">
            {courseTitle}
          </h3>
          <p className="mt-1.5 text-sm text-muted-foreground">
            {instructorName}
          </p>
        </div>
        {course?.description ? (
          <p className="mt-4 min-h-10 line-clamp-2 text-sm leading-5 text-muted-foreground">
            {course.description}
          </p>
        ) : null}

        <div className="mt-auto grid grid-cols-2 gap-3 border-t border-border pt-4">
          <div>
            <p className="text-xs text-muted-foreground">Admission</p>
            <p className="mt-1 text-sm font-semibold text-foreground">
              {formatFee(course?.admission_fee)}
            </p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Monthly</p>
            <p className="mt-1 text-sm font-semibold text-foreground">
              {formatFee(course?.monthly_fee)}
            </p>
          </div>
        </div>

        <div className="mt-4 flex items-center justify-between text-sm font-semibold text-primary">
          <span>Explore course</span>
          <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </div>
      </div>
      </button>
      {canEdit && courseId && (
        <div className="px-5 pb-5">
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="w-full"
            onClick={() => navigate(`/teacher/courses/${courseId}/edit`)}
          >
            Edit Course
          </Button>
        </div>
      )}
    </article>
  );
}

export default PublicCourseCard;
