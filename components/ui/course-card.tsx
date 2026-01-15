"use client";

import { motion } from "motion/react";
import { cn } from "@/lib/utils";
import Link from "next/link";

interface CourseCardProps {
    courseId: string;
    courseName: string;
    courseDescription: string;
    level: string;
    chaptersCount: number;
    createdAt: Date;
    className?: string;
}

export function CourseCard({
    courseId,
    courseName,
    courseDescription,
    level,
    chaptersCount,
    createdAt,
    className,
}: CourseCardProps) {
    const formatDate = (date: Date) => {
        return new Intl.DateTimeFormat("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
        }).format(date);
    };

    const levelColors = {
        Beginner: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400",
        Intermediate: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
        Advanced: "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400",
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            whileHover={{ y: -4 }}
            transition={{ duration: 0.3 }}
            className={cn("group", className)}
        >
            <Link
                href={`/course/${courseId}`}
                className="block h-full"
            >
                <div className="flex h-full flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-lg transition-all duration-300 hover:border-indigo-300 hover:shadow-xl dark:border-neutral-800 dark:bg-neutral-900 dark:hover:border-indigo-900">
                    {/* Gradient Header */}
                    <div className="h-2 bg-gradient-to-r from-indigo-500 to-purple-600" />

                    <div className="flex flex-1 flex-col p-6">
                        {/* Meta Info */}
                        <div className="mb-4 flex items-center justify-between">
                            <span
                                className={cn(
                                    "rounded-full px-3 py-1 text-xs font-semibold",
                                    levelColors[level as keyof typeof levelColors] ||
                                    levelColors.Beginner
                                )}
                            >
                                {level}
                            </span>
                            <span className="text-xs text-gray-400 dark:text-gray-500">
                                {formatDate(createdAt)}
                            </span>
                        </div>

                        {/* Course Title */}
                        <h3 className="mb-2 text-xl font-bold text-gray-900 transition-colors group-hover:text-indigo-600 dark:text-white dark:group-hover:text-indigo-400">
                            {courseName}
                        </h3>

                        {/* Description */}
                        <p className="mb-4 line-clamp-2 flex-1 text-sm text-gray-600 dark:text-gray-400">
                            {courseDescription}
                        </p>

                        {/* Footer */}
                        <div className="flex items-center justify-between border-t border-gray-100 pt-4 dark:border-neutral-800">
                            <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
                                <svg
                                    className="h-4 w-4"
                                    fill="none"
                                    stroke="currentColor"
                                    viewBox="0 0 24 24"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={2}
                                        d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
                                    />
                                </svg>
                                {chaptersCount} Chapters
                            </div>
                            <span className="text-sm font-medium text-indigo-600 transition-all group-hover:translate-x-1 dark:text-indigo-400">
                                Continue →
                            </span>
                        </div>
                    </div>
                </div>
            </Link>
        </motion.div>
    );
}
