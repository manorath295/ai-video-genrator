"use client";

import {
    InputGroup,
    InputGroupAddon,
    InputGroupButton,
    InputGroupTextarea,
} from "@/components/ui/input-group";
import React, { useState } from "react";
import type { Course } from "@/module/course/types/course.types";
import { motion } from "motion/react";
import { GradientBackground } from "@/components/ui/gradient-background";
import { Sparkles, BookOpen, Video, Zap } from "lucide-react";
import Link from "next/link";

type RecentCourse = {
    id: string;
    courseId: string;
    courseName: string;
    courseDescription: string;
    level: string;
    createdAt: string;
    _count: {
        chapters: number;
    };
};

const DashboardHome = ({ initialCourses }: { initialCourses: RecentCourse[] }) => {
    const [topic, setTopic] = useState("");
    const [loading, setLoading] = useState(false);
    const [course, setCourse] = useState<Course | null>(null);
    const [error, setError] = useState<string | null>(null);

    const handleSubmit = async () => {
        if (!topic.trim()) {
            setError("Please enter a course topic");
            return;
        }

        setLoading(true);
        setError(null);
        setCourse(null);

        try {
            const response = await fetch("/api/course/generate", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ topic }),
            });

            const data = await response.json();

            if (!data.success) {
                throw new Error(data.error || "Failed to generate course");
            }

            setCourse(data.course);
            setTopic("");
        } catch (err) {
            setError(err instanceof Error ? err.message : "Something went wrong");
        } finally {
            setLoading(false);
        }
    };

    return (
        <GradientBackground variant="dots" className="min-h-screen">
            <div className="flex min-h-screen flex-col items-center justify-center gap-8 p-8">
                {/* Hero Section */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                    className="text-center"
                >
                    <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
                        className="mb-6 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-indigo-500/10 to-purple-500/10 px-4 py-2 backdrop-blur-sm"
                    >
                        <Sparkles className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                        <span className="text-sm font-medium text-indigo-600 dark:text-indigo-400">
                            AI-Powered Learning
                        </span>
                    </motion.div>

                    <h1 className="mb-4 text-5xl font-bold tracking-tight md:text-6xl lg:text-7xl">
                        Learn Smarter with{" "}
                        <span className="gradient-text-brand">AI Video Courses</span>
                    </h1>
                    <p className="mx-auto max-w-2xl text-lg text-gray-600 dark:text-gray-400">
                        Transform any topic into a comprehensive video course with AI-generated
                        content, slides, and narration in minutes.
                    </p>
                </motion.div>

                {/* Features */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3, duration: 0.5 }}
                    className="mb-4 flex flex-wrap items-center justify-center gap-6"
                >
                    {[
                        { icon: BookOpen, text: "Structured Content" },
                        { icon: Video, text: "Video Generation" },
                        { icon: Zap, text: "Instant Creation" },
                    ].map((feature, idx) => (
                        <div
                            key={idx}
                            className="flex items-center gap-2 rounded-full bg-white/50 px-4 py-2 backdrop-blur-sm dark:bg-white/5"
                        >
                            <feature.icon className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                                {feature.text}
                            </span>
                        </div>
                    ))}
                </motion.div>

                {/* Recent Course History */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.35, duration: 0.5 }}
                    className="w-full max-w-5xl"
                >
                    <div className="glass-strong rounded-2xl p-6 shadow-2xl">
                        <div className="mb-4 flex items-center justify-between">
                            <div>
                                <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                                    Generated Course History
                                </h2>
                                <p className="text-sm text-gray-600 dark:text-gray-400">
                                    Your recently generated courses are saved here.
                                </p>
                            </div>
                        </div>

                        {initialCourses.length > 0 ? (
                            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                                {initialCourses.map((item) => (
                                    <Link
                                        key={item.id}
                                        href={`/course/${item.courseId}`}
                                        className="group rounded-2xl border border-gray-200 bg-white p-5 transition-all hover:-translate-y-1 hover:border-indigo-300 hover:shadow-xl dark:border-neutral-800 dark:bg-neutral-900"
                                    >
                                        <div className="mb-3 flex items-center justify-between">
                                            <span className="inline-flex rounded-full bg-indigo-500/10 px-3 py-1 text-xs font-semibold text-indigo-600 dark:text-indigo-300">
                                                {item.level}
                                            </span>
                                            <span className="text-xs text-gray-500 dark:text-gray-400">
                                                {new Intl.DateTimeFormat("en-US", {
                                                    month: "short",
                                                    day: "numeric",
                                                }).format(new Date(item.createdAt))}
                                            </span>
                                        </div>
                                        <h3 className="mb-2 text-lg font-semibold text-gray-900 group-hover:text-indigo-600 dark:text-white dark:group-hover:text-indigo-300">
                                            {item.courseName}
                                        </h3>
                                        <p className="mb-4 line-clamp-2 text-sm text-gray-600 dark:text-gray-400">
                                            {item.courseDescription}
                                        </p>
                                        <div className="flex items-center justify-between text-sm text-gray-500 dark:text-gray-400">
                                            <span>{item._count.chapters} chapters</span>
                                            <span className="text-indigo-600 transition-transform group-hover:translate-x-1 dark:text-indigo-300">
                                                Open →
                                            </span>
                                        </div>
                                    </Link>
                                ))}
                            </div>
                        ) : (
                            <div className="rounded-2xl border border-dashed border-gray-300 p-8 text-center text-sm text-gray-600 dark:border-neutral-700 dark:text-gray-400">
                                No generated courses yet. Create your first course and it will appear here.
                            </div>
                        )}
                    </div>
                </motion.div>

                {/* Course Generation Input */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4, duration: 0.5 }}
                    className="w-full max-w-2xl"
                >
                    <div className="glass-strong rounded-2xl p-6 shadow-2xl">
                        <InputGroup>
                            <InputGroupTextarea
                                data-slot="input-group-control"
                                className="field-sizing-content flex min-h-20 w-full resize-none rounded-xl border-2 border-gray-200 bg-white px-4 py-3 text-base outline-none transition-all focus:border-indigo-500 dark:border-neutral-700 dark:bg-neutral-900 dark:focus:border-indigo-500 md:text-sm"
                                placeholder="Enter any topic (e.g., 'Machine Learning Fundamentals', 'Spanish for Beginners')..."
                                value={topic}
                                onChange={(e) => setTopic(e.target.value)}
                                disabled={loading}
                                onKeyDown={(e) => {
                                    if (e.key === "Enter" && !e.shiftKey) {
                                        e.preventDefault();
                                        handleSubmit();
                                    }
                                }}
                            />
                            <InputGroupAddon align="block-end">
                                <InputGroupButton
                                    className="ml-auto bg-gradient-to-r from-indigo-600 to-purple-600 text-white hover:from-indigo-700 hover:to-purple-700"
                                    size="sm"
                                    variant="default"
                                    onClick={handleSubmit}
                                    disabled={loading || !topic.trim()}
                                >
                                    {loading ? (
                                        <span className="flex items-center gap-2">
                                            <svg
                                                className="h-4 w-4 animate-spin"
                                                fill="none"
                                                viewBox="0 0 24 24"
                                            >
                                                <circle
                                                    className="opacity-25"
                                                    cx="12"
                                                    cy="12"
                                                    r="10"
                                                    stroke="currentColor"
                                                    strokeWidth="4"
                                                />
                                                <path
                                                    className="opacity-75"
                                                    fill="currentColor"
                                                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                                                />
                                            </svg>
                                            Generating...
                                        </span>
                                    ) : (
                                        "Generate Course"
                                    )}
                                </InputGroupButton>
                            </InputGroupAddon>
                        </InputGroup>
                    </div>
                </motion.div>

                {/* Error Message */}
                {error && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="w-full max-w-2xl rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600 dark:border-red-900/50 dark:bg-red-900/20 dark:text-red-400"
                    >
                        <div className="flex items-center gap-2">
                            <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 20 20">
                                <path
                                    fillRule="evenodd"
                                    d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                                    clipRule="evenodd"
                                />
                            </svg>
                            {error}
                        </div>
                    </motion.div>
                )}

                {/* Generated Course */}
                {course && (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5 }}
                        className="w-full max-w-4xl"
                    >
                        <div className="glass-strong rounded-2xl p-8 shadow-2xl">
                            <div className="mb-6 border-b border-gray-200 pb-6 dark:border-neutral-700">
                                <h2 className="mb-2 text-3xl font-bold text-gray-900 dark:text-white">
                                    {course.courseName}
                                </h2>
                                <p className="text-gray-600 dark:text-gray-400">
                                    {course.courseDescription}
                                </p>
                                <div className="mt-4 flex items-center gap-4">
                                    <span className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-indigo-500 to-purple-600 px-4 py-1.5 text-sm font-semibold text-white">
                                        {course.level}
                                    </span>
                                    <span className="text-sm text-gray-600 dark:text-gray-400">
                                        {course.totalChapters} Chapters
                                    </span>
                                </div>
                            </div>

                            <div className="space-y-3">
                                {course.chapters.map((chapter, idx) => (
                                    <motion.a
                                        key={chapter.chapterId}
                                        href={`/course/${course.courseId}/chapter/${chapter.chapterId}`}
                                        initial={{ opacity: 0, x: -20 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        transition={{ delay: idx * 0.1 }}
                                        className="group block rounded-xl border border-gray-200 bg-white p-5 transition-all hover:border-indigo-300 hover:shadow-lg dark:border-neutral-800 dark:bg-neutral-900 dark:hover:border-indigo-900"
                                    >
                                        <div className="flex items-start gap-4">
                                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 text-sm font-bold text-white">
                                                {idx + 1}
                                            </div>
                                            <div className="flex-1">
                                                <h3 className="mb-2 font-semibold text-gray-900 group-hover:text-indigo-600 dark:text-white dark:group-hover:text-indigo-400">
                                                    {chapter.chapterTitle}
                                                </h3>
                                                <ul className="space-y-1 text-sm text-gray-600 dark:text-gray-400">
                                                    {chapter.subContent.slice(0, 3).map((item, i) => (
                                                        <li key={i} className="flex items-start gap-2">
                                                            <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-indigo-500" />
                                                            {item}
                                                        </li>
                                                    ))}
                                                    {chapter.subContent.length > 3 && (
                                                        <li className="text-xs text-gray-500">
                                                            +{chapter.subContent.length - 3} more topics
                                                        </li>
                                                    )}
                                                </ul>
                                            </div>
                                            <div className="text-indigo-600 transition-transform group-hover:translate-x-1 dark:text-indigo-400">
                                                →
                                            </div>
                                        </div>
                                    </motion.a>
                                ))}
                            </div>
                        </div>
                    </motion.div>
                )}
            </div>
        </GradientBackground>
    );
};

export default DashboardHome;
