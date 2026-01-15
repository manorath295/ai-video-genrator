"use client";

import { StatsCard } from '@/components/ui/stats-card';
import { BookOpen, GraduationCap, TrendingUp } from 'lucide-react';

interface ProfileStatsProps {
    totalCourses: number;
    totalChapters: number;
    recentCourses: number;
}

export function ProfileStats({ totalCourses, totalChapters, recentCourses }: ProfileStatsProps) {
    return (
        <div className="grid gap-6 md:grid-cols-3">
            <StatsCard
                title="Total Courses"
                value={totalCourses}
                icon={GraduationCap}
                description="Courses created"
                gradient="primary"
            />
            <StatsCard
                title="Total Chapters"
                value={totalChapters}
                icon={BookOpen}
                description="Learning modules"
                gradient="secondary"
            />
            <StatsCard
                title="Recent Activity"
                value={recentCourses}
                icon={TrendingUp}
                description="Courses this month"
                gradient="success"
            />
        </div>
    );
}
