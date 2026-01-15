"use client";

import { motion } from "motion/react";
import { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface StatsCardProps {
    title: string;
    value: string | number;
    icon: LucideIcon;
    description?: string;
    trend?: {
        value: number;
        isPositive: boolean;
    };
    gradient?: "primary" | "secondary" | "success" | "warning";
    className?: string;
}

const gradientClasses = {
    primary: "from-indigo-500 to-purple-600",
    secondary: "from-pink-500 to-rose-600",
    success: "from-emerald-500 to-teal-600",
    warning: "from-amber-500 to-orange-600",
};

export function StatsCard({
    title,
    value,
    icon: Icon,
    description,
    trend,
    gradient = "primary",
    className,
}: StatsCardProps) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className={cn(
                "group relative overflow-hidden rounded-2xl bg-white p-6 shadow-lg border border-gray-100 transition-all duration-300 hover:shadow-xl hover:border-indigo-200 dark:bg-neutral-900 dark:border-neutral-800 dark:hover:border-indigo-900",
                className
            )}
        >
            {/* Gradient Background */}
            <div
                className={cn(
                    "absolute top-0 right-0 w-32 h-32 bg-gradient-to-br opacity-10 rounded-full blur-3xl transition-opacity group-hover:opacity-20",
                    gradientClasses[gradient]
                )}
            />

            <div className="relative flex items-start justify-between">
                <div className="flex-1">
                    <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                        {title}
                    </p>
                    <div className="mt-2 flex items-baseline gap-2">
                        <h3 className="text-3xl font-bold text-gray-900 dark:text-white">
                            {value}
                        </h3>
                        {trend && (
                            <span
                                className={cn(
                                    "text-sm font-medium",
                                    trend.isPositive
                                        ? "text-emerald-600 dark:text-emerald-400"
                                        : "text-red-600 dark:text-red-400"
                                )}
                            >
                                {trend.isPositive ? "+" : ""}
                                {trend.value}%
                            </span>
                        )}
                    </div>
                    {description && (
                        <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                            {description}
                        </p>
                    )}
                </div>

                <div
                    className={cn(
                        "flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br shadow-lg transition-transform group-hover:scale-110",
                        gradientClasses[gradient]
                    )}
                >
                    <Icon className="h-6 w-6 text-white" />
                </div>
            </div>
        </motion.div>
    );
}
