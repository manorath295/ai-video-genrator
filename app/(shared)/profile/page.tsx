import { auth } from '@/lib/auth';
import prisma from '@/lib/db';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { CourseCard } from '@/components/ui/course-card';
import { GradientBackground } from '@/components/ui/gradient-background';
import { Sparkles } from 'lucide-react';
import { ProfileStats } from '@/components/profile-stats';
import { CourseEmptyState } from '@/components/course-empty-state';

// Helper to format date
const formatDate = (date: Date) => {
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  }).format(date);
};

const ProfilePage = async () => {
  const session = await auth.api.getSession({
    headers: await headers()
  });

  if (!session?.user) {
    redirect('/login');
  }

  // Fetch user's courses
  const courses = await prisma.course.findMany({
    where: {
      userId: session.user.id
    },
    orderBy: {
      createdAt: 'desc'
    },
    include: {
      _count: {
        select: { chapters: true }
      }
    }
  });

  // Calculate stats
  const totalCourses = courses.length;
  const totalChapters = courses.reduce((sum, course) => sum + course._count.chapters, 0);
  const recentCourses = courses.slice(0, 3).length;

  return (
    <GradientBackground variant="grid" className="min-h-screen">
      <div className="min-h-screen p-8">
        <div className="mx-auto max-w-7xl space-y-8">
          {/* Profile Header */}
          <div className="glass-strong rounded-3xl p-8 shadow-2xl">
            <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
              <div className="flex items-center gap-6">
                {session.user.image ? (
                  <img
                    src={session.user.image}
                    alt={session.user.name || 'User'}
                    className="h-24 w-24 rounded-full border-4 border-indigo-500/20 object-cover ring-4 ring-indigo-500/10"
                  />
                ) : (
                  <div className="flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 text-4xl font-bold text-white shadow-lg">
                    {(session.user.name?.[0] || 'U').toUpperCase()}
                  </div>
                )}
                <div>
                  <h1 className="text-4xl font-bold text-gray-900 dark:text-white">
                    {session.user.name}
                  </h1>
                  <p className="text-gray-600 dark:text-gray-400">
                    {session.user.email}
                  </p>
                  <div className="mt-2 flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
                    <Sparkles className="h-4 w-4" />
                    <span>Member since {formatDate(session.user.createdAt)}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Statistics Cards */}
          <ProfileStats
            totalCourses={totalCourses}
            totalChapters={totalChapters}
            recentCourses={recentCourses}
          />

          {/* Courses Section */}
          <div>
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-3xl font-bold text-gray-900 dark:text-white">
                My Courses ({courses.length})
              </h2>
            </div>

            {courses.length > 0 ? (
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {courses.map((course) => (
                  <CourseCard
                    key={course.id}
                    courseId={course.courseId}
                    courseName={course.courseName}
                    courseDescription={course.courseDescription}
                    level={course.level}
                    chaptersCount={course._count.chapters}
                    createdAt={course.createdAt}
                  />
                ))}
              </div>
            ) : (
              <CourseEmptyState />
            )}
          </div>
        </div>
      </div>
    </GradientBackground>
  );
};

export default ProfilePage;

