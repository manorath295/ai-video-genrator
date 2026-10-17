"use client";

import React, { useMemo, useState } from "react";
import {
    LiveEditor,
    LiveError,
    LivePreview,
    LiveProvider,
} from "react-live";
import { RotateCcw } from "lucide-react";

const defaultCode = `<div style={{ display: "flex", gap: 12, alignItems: "stretch" }}>
  <div style={{ flex: 1, padding: 16, borderRadius: 8, background: "#2563eb", color: "white" }}>
    Box 1
  </div>
  <div style={{ flex: 1, padding: 16, borderRadius: 8, background: "#16a34a", color: "white" }}>
    Box 2
  </div>
</div>`;

interface AILivePreviewProps {
    title?: string;
    description?: string;
    initialCode?: string;
}

export function AILivePreview({
    title = "Interactive Concept",
    description = "Edit the JSX and see the UI update instantly.",
    initialCode = defaultCode,
}: AILivePreviewProps) {
    const [code, setCode] = useState(initialCode);

    const scope = useMemo(
        () => ({
            React,
            useState,
        }),
        []
    );

    return (
        <section className="rounded-lg border border-gray-200 bg-white shadow-lg dark:border-neutral-800 dark:bg-neutral-800">
            <div className="flex flex-col gap-4 border-b border-gray-200 p-5 dark:border-neutral-700 md:flex-row md:items-center md:justify-between">
                <div>
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                        {title}
                    </h3>
                    <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                        {description}
                    </p>
                </div>
                <button
                    type="button"
                    onClick={() => setCode(initialCode)}
                    className="inline-flex items-center justify-center gap-2 rounded-md border border-gray-200 px-3 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50 dark:border-neutral-700 dark:text-gray-200 dark:hover:bg-neutral-900"
                >
                    <RotateCcw className="h-4 w-4" />
                    Reset
                </button>
            </div>

            <LiveProvider code={code} scope={scope}>
                <div className="grid gap-0 lg:grid-cols-2">
                    <div className="border-b border-gray-200 dark:border-neutral-700 lg:border-b-0 lg:border-r">
                        <div className="border-b border-gray-200 px-4 py-2 text-xs font-semibold uppercase tracking-wide text-gray-500 dark:border-neutral-700 dark:text-gray-400">
                            JSX Input
                        </div>
                        <LiveEditor
                            onChange={setCode}
                            className="min-h-64 overflow-auto bg-neutral-950 p-4 font-mono text-sm text-white outline-none"
                            style={{
                                fontFamily:
                                    "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",
                            }}
                        />
                    </div>

                    <div>
                        <div className="border-b border-gray-200 px-4 py-2 text-xs font-semibold uppercase tracking-wide text-gray-500 dark:border-neutral-700 dark:text-gray-400">
                            Live Preview
                        </div>
                        <div className="min-h-64 bg-gray-50 p-5 dark:bg-neutral-950">
                            <div className="rounded-md border border-dashed border-gray-300 bg-white p-4 dark:border-neutral-700 dark:bg-neutral-900">
                                <LivePreview />
                            </div>
                            <LiveError className="mt-4 rounded-md border border-red-200 bg-red-50 p-3 font-mono text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-300" />
                        </div>
                    </div>
                </div>
            </LiveProvider>
        </section>
    );
}
