"use client";

import { motion } from "motion/react";
import { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { ReactNode } from "react";

interface EmptyStateProps {
    icon: LucideIcon;
    title: string;
    description: string;
    action?: {
        label: string;
        onClick?: () => void;
        href?: string;
    };
    className?: string;
    children?: ReactNode;
}

export function EmptyState({
    icon: Icon,
    title,
    description,
    action,
    className,
    children,
}: EmptyStateProps) {
    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.3 }}
            className={cn(
                "flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-gray-300 bg-gray-50/50 p-12 text-center backdrop-blur-sm dark:border-neutral-700 dark:bg-neutral-800/50",
                className
            )}
        >
            <div className="mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-indigo-100 to-purple-100 dark:from-indigo-900/30 dark:to-purple-900/30">
                <Icon className="h-10 w-10 text-indigo-600 dark:text-indigo-400" />
            </div>

            <h3 className="mb-2 text-xl font-semibold text-gray-900 dark:text-white">
                {title}
            </h3>

            <p className="mb-6 max-w-sm text-gray-600 dark:text-gray-400">
                {description}
            </p>

            {action && (
                action.href ? (
                    <a
                        href={action.href}
                        className="inline-flex items-center justify-center rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 px-6 py-3 font-medium text-white shadow-lg transition-all hover:shadow-xl hover:from-indigo-700 hover:to-purple-700"
                    >
                        {action.label}
                    </a>
                ) : (
                    <button
                        onClick={action.onClick}
                        className="inline-flex items-center justify-center rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 px-6 py-3 font-medium text-white shadow-lg transition-all hover:shadow-xl hover:from-indigo-700 hover:to-purple-700"
                    >
                        {action.label}
                    </button>
                )
            )}

            {children}
        </motion.div>
    );
}
