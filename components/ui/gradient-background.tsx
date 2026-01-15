"use client";

import { cn } from "@/lib/utils";
import { ReactNode } from "react";

interface GradientBackgroundProps {
    variant?: "primary" | "secondary" | "animated" | "dots" | "grid";
    className?: string;
    children?: ReactNode;
}

export function GradientBackground({
    variant = "primary",
    className,
    children,
}: GradientBackgroundProps) {
    const variants = {
        primary: "bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 dark:from-neutral-950 dark:via-indigo-950/20 dark:to-purple-950/20",
        secondary: "bg-gradient-to-br from-pink-50 via-rose-50 to-orange-50 dark:from-neutral-950 dark:via-pink-950/20 dark:to-rose-950/20",
        animated: "animated-gradient",
        dots: "bg-gray-50 dark:bg-neutral-950 dot-pattern",
        grid: "bg-gray-50 dark:bg-neutral-950 grid-pattern",
    };

    return (
        <div className={cn("relative min-h-full", variants[variant], className)}>
            {children}
        </div>
    );
}
