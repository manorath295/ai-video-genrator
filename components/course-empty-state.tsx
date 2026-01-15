"use client";

import { EmptyState } from '@/components/ui/empty-state';
import { GraduationCap } from 'lucide-react';

export function CourseEmptyState() {
    return (
        <EmptyState
            icon={GraduationCap}
            title="No courses yet"
            description="Create your first AI-generated course to get started on your learning journey!"
            action={{
                label: "Generate New Course",
                href: "/",
            }}
        />
    );
}
