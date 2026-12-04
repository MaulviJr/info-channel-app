import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { BookOpen, RefreshCw, Search, X } from 'lucide-react';
import { listCoursesAPI } from '../../api/course.api.js';
import PublicCourseCard from '../../components/courses/PublicCourseCard';

const CoursesPage = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const coursesQuery = useQuery({
    queryKey: ['publicCourses'],
    queryFn: () => listCoursesAPI({ page: 1, limit: 12 }),
  });

  const courses = coursesQuery.data?.data?.data?.courses || [];
  const query = searchTerm.trim().toLowerCase();
  const filteredCourses = query
    ? courses.filter((course) => {
        const searchableText = [
          course.title,
          course.description,
          course.instructor_name,
          course.instructor?.name,
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();

        return searchableText.includes(query);
      })
    : courses;

  if (coursesQuery.isLoading) {
    return (
      <div className="mx-auto flex max-w-7xl flex-wrap justify-center gap-6 px-4 pb-16 pt-28 sm:px-6 lg:px-8">
        {[0, 1, 2].map((item) => (
          <div
            key={item}
            className="w-full max-w-[360px] flex-[1_1_300px] overflow-hidden rounded-2xl border border-border bg-card animate-pulse"
          >
            <div className="h-48 bg-muted" />
            <div className="space-y-3 p-5">
              <div className="h-5 w-2/3 rounded bg-muted" />
              <div className="h-4 w-1/3 rounded bg-muted" />
              <div className="h-12 rounded bg-muted" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (coursesQuery.isError) {
    return (
      <div className="flex min-h-[55vh] flex-col items-center justify-center gap-4 px-4 pt-20 text-center">
        <RefreshCw className="w-8 h-8 text-muted-foreground/60" />
        <div>
          <h1 className="font-semibold text-foreground">Courses could not load</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Check your connection and try again.
          </p>
        </div>
        <button
          type="button"
          onClick={() => coursesQuery.refetch()}
          className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition hover:bg-primary/90"
        >
          Try again
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-10 px-4 pb-20 pt-28 sm:px-6 lg:px-8">
      <header className="mx-auto flex w-full max-w-2xl flex-col items-center text-center">
        <span className="mb-3 rounded-full border border-primary/15 bg-primary/5 px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-primary">
          Learn with Info Channel
        </span>
        <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          Find your next course
        </h1>
        <p className="mt-3 text-sm leading-6 text-muted-foreground sm:text-base">
          Explore practical courses taught by experienced instructors.
        </p>

        <div className="relative mt-7 w-full max-w-lg">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground"
          />
          <input
            type="search"
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
            placeholder="Search courses, topics, or instructors"
            aria-label="Search courses"
            className="h-12 w-full rounded-xl border border-border bg-card pl-12 pr-12 text-sm text-foreground shadow-sm outline-none transition placeholder:text-muted-foreground/75 focus:border-primary focus:ring-4 focus:ring-primary/10"
          />
          {searchTerm && (
            <button
              type="button"
              onClick={() => setSearchTerm('')}
              aria-label="Clear course search"
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-muted-foreground transition hover:bg-muted hover:text-foreground"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </header>

      <section aria-label="Available courses">
        <div className="mb-5 flex items-center justify-between border-b border-border pb-3">
          <h2 className="text-lg font-semibold text-foreground">
            Available courses
          </h2>
          <span className="text-sm text-muted-foreground" aria-live="polite">
            {filteredCourses.length} {filteredCourses.length === 1 ? 'course' : 'courses'}
          </span>
        </div>

        {filteredCourses.length ? (
          <div className="flex flex-wrap justify-center gap-6">
            {filteredCourses.map((course) => (
              <PublicCourseCard key={course.id} course={course} />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-card px-6 py-16 text-center">
            <BookOpen className="mb-4 h-10 w-10 text-primary/60" />
            <h3 className="font-semibold text-foreground">
              {courses.length ? 'No matching courses' : 'No courses available yet'}
            </h3>
            <p className="mt-2 max-w-md text-sm leading-6 text-muted-foreground">
              {courses.length
                ? 'Try another title, topic, or instructor name.'
                : 'Published courses will appear here as soon as they are available.'}
            </p>
            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm('')}
                className="mt-5 text-sm font-semibold text-primary hover:underline"
              >
                Clear search
              </button>
            )}
          </div>
        )}
      </section>
    </div>
  );
};

export default CoursesPage;
