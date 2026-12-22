import { requiredAuth } from "@/module/auth/utils/auth-utils";
import prisma from "@/lib/db";
import DashboardHome from "@/module/dashboard/ChatBot";

export default async function Home() {
  const session = await requiredAuth();

  const recentCourses = await prisma.course.findMany({
    where: {
      userId: session.user.id,
    },
    orderBy: {
      createdAt: "desc",
    },
    take: 6,
    include: {
      _count: {
        select: {
          chapters: true,
        },
      },
    },
  });

  const recentCourseHistory = recentCourses.map((course) => ({
    id: course.id,
    courseId: course.courseId,
    courseName: course.courseName,
    courseDescription: course.courseDescription,
    level: course.level,
    createdAt: course.createdAt.toISOString(),
    _count: {
      chapters: course._count.chapters,
    },
  }));

  return (
    <DashboardHome initialCourses={recentCourseHistory} />
  );
}
