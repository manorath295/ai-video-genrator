import prisma from "@/lib/db";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { GradientBackground } from "@/components/ui/gradient-background";
import { ArrowLeft, BookOpen, Play } from "lucide-react";

export default async function CourseOverviewPage({
    params,
}: {
    params: Promise<{ courseId: string }>;
}) {
    const { courseId } = await params;
    const session = await auth.api.getSession({
        headers: await headers(),
    });

    if (!session?.user) {
        redirect("/login");
    }

    const course = await prisma.course.findUnique({
        where: {
            courseId: courseId,
        },
        include: {
            chapters: {
                orderBy: {
                    createdAt: "asc",
                },
                include: {
                    slides: true
                }
            },
        },
    });

    if (!course) {
        return notFound();
    }

    const levelColors = {
        Beginner: "from-emerald-500 to-teal-600",
        Intermediate: "from-blue-500 to-indigo-600",
        Advanced: "from-purple-500 to-pink-600",
    };

    return (
        <GradientBackground variant="dots" className="min-h-screen">
            <div className="min-h-screen p-8">
                <div className="mx-auto max-w-5xl space-y-8">
                    {/* Back Button */}
                    <Link
                        href="/profile"
                        className="inline-flex items-center gap-2 text-sm font-medium text-gray-600 transition-colors hover:text-indigo-600 dark:text-gray-400 dark:hover:text-indigo-400"
                    >
                        <ArrowLeft className="h-4 w-4" />
                        Back to Profile
                    </Link>

                    {/* Course Header */}
                    <div className="glass-strong overflow-hidden rounded-3xl shadow-2xl">
                        {/* Gradient Top Bar */}
                        <div className={`h-2 bg-gradient-to-r ${levelColors[course.level as keyof typeof levelColors] || levelColors.Beginner}`} />

                        <div className="p-8">
                            <div className="mb-6 flex flex-wrap items-center gap-3">
                                <span className={`inline-flex items-center gap-2 rounded-full bg-gradient-to-r ${levelColors[course.level as keyof typeof levelColors] || levelColors.Beginner} px-4 py-1.5 text-sm font-semibold text-white shadow-lg`}>
                                    {course.level}
                                </span>
                                <span className="flex items-center gap-2 rounded-full bg-gray-100 px-4 py-1.5 text-sm font-semibold text-gray-700 dark:bg-neutral-800 dark:text-gray-300">
                                    <BookOpen className="h-4 w-4" />
                                    {course.chapters.length} Chapters
                                </span>
                            </div>

                            <h1 className="mb-4 text-4xl font-bold text-gray-900 dark:text-white md:text-5xl">
                                {course.courseName}
                            </h1>
                            <p className="text-lg text-gray-600 dark:text-gray-400">
                                {course.courseDescription}
                            </p>
                        </div>
                    </div>

                    {/* Course Content */}
                    <div>
                        <h2 className="mb-6 text-2xl font-bold text-gray-900 dark:text-white">
                            Course Content
                        </h2>
                        <div className="space-y-4">
                            {course.chapters.map((chapter, index) => (
                                <Link
                                    key={chapter.id}
                                    href={`/course/${course.courseId}/chapter/${chapter.chapterId}`}
                                    className="group block"
                                >
                                    <div className="glass-strong overflow-hidden rounded-2xl transition-all duration-300 hover:shadow-xl hover:shadow-indigo-500/10">
                                        <div className="flex items-center gap-6 p-6">
                                            {/* Chapter Number Badge */}
                                            <div className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${levelColors[course.level as keyof typeof levelColors] || levelColors.Beginner} text-lg font-bold text-white shadow-lg transition-transform group-hover:scale-110`}>
                                                {index + 1}
                                            </div>

                                            {/* Chapter Info */}
                                            <div className="flex-1">
                                                <h3 className="mb-2 text-lg font-semibold text-gray-900 transition-colors group-hover:text-indigo-600 dark:text-white dark:group-hover:text-indigo-400">
                                                    {chapter.chapterTitle}
                                                </h3>
                                                <div className="flex items-center gap-4 text-sm text-gray-600 dark:text-gray-400">
                                                    <span className="flex items-center gap-1">
                                                        <Play className="h-4 w-4" />
                                                        {chapter.slides.length > 0 ? `${chapter.slides.length} Slides` : "Not started"}
                                                    </span>
                                                </div>
                                            </div>

                                            {/* Arrow Icon */}
                                            <div className="text-gray-400 transition-all group-hover:translate-x-2 group-hover:text-indigo-600 dark:text-gray-500 dark:group-hover:text-indigo-400">
                                                <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                                </svg>
                                            </div>
                                        </div>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </GradientBackground>
    );
}

