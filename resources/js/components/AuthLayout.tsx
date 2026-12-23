import { Link } from '@inertiajs/react';
import type { ReactNode } from 'react';

export default function AuthLayout({
    title,
    subtitle,
    children,
    footer,
}: {
    title: string;
    subtitle: string;
    children: ReactNode;
    footer: ReactNode;
}) {
    return (
        <div className="min-h-screen bg-[#f6f4ef] text-stone-900">
            <div className="grid min-h-screen lg:grid-cols-[1.05fr_1fr]">
                <aside className="relative hidden overflow-hidden bg-[#1c1917] p-12 text-stone-200 lg:flex lg:flex-col lg:justify-between">
                    <div className="pointer-events-none absolute -top-32 -right-32 h-96 w-96 rounded-full bg-amber-400/10 blur-3xl" />
                    <div className="pointer-events-none absolute -bottom-40 -left-20 h-96 w-96 rounded-full bg-emerald-400/10 blur-3xl" />

                    <Link href="/" className="relative flex items-center gap-3">
                        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-400 text-stone-950">
                            <StackIcon className="h-5 w-5" />
                        </span>
                        <span>
                            <span className="block text-lg font-semibold tracking-tight text-white">Atlas</span>
                            <span className="block text-[11px] tracking-wide text-stone-500 uppercase">
                                AI Knowledge Base
                            </span>
                        </span>
                    </Link>

                    <div className="relative max-w-md">
                        <p className="font-serif text-4xl leading-tight text-white">
                            Your notes, finally <span className="text-amber-300 italic">answer back.</span>
                        </p>
                        <p className="mt-5 text-base leading-7 text-stone-400">
                            Upload the documents you already rely on. Atlas indexes them, finds the relevant passages,
                            and answers questions with your own material as the source.
                        </p>

                        <div className="mt-10 space-y-4">
                            {[
                                ['01', 'Add documents', 'Paste Markdown or text, or upload a file.'],
                                ['02', 'Automatic indexing', 'Content is chunked and embedded in the background.'],
                                ['03', 'Ask in plain language', 'Answers are grounded in passages from your library.'],
                            ].map(([step, heading, copy]) => (
                                <div key={step} className="flex gap-4">
                                    <span className="mt-0.5 font-mono text-xs text-amber-300/80">{step}</span>
                                    <div>
                                        <p className="text-sm font-medium text-stone-100">{heading}</p>
                                        <p className="mt-0.5 text-sm text-stone-500">{copy}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    <p className="relative text-xs text-stone-600">
                        Private by default. Every document and conversation is scoped to your account.
                    </p>
                </aside>

                <main className="flex items-center justify-center px-5 py-10 sm:px-8">
                    <div className="w-full max-w-md">
                        <Link href="/" className="mb-10 flex items-center gap-2.5 lg:hidden">
                            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-stone-900 text-amber-300">
                                <StackIcon className="h-5 w-5" />
                            </span>
                            <span className="text-base font-semibold tracking-tight">Atlas</span>
                        </Link>

                        <h1 className="text-3xl font-semibold tracking-tight text-stone-950">{title}</h1>
                        <p className="mt-2 text-sm leading-6 text-stone-500">{subtitle}</p>

                        <div className="mt-8">{children}</div>

                        <p className="mt-8 text-center text-sm text-stone-500">{footer}</p>
                    </div>
                </main>
            </div>
        </div>
    );
}

function StackIcon({ className }: { className?: string }) {
    return (
        <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            className={className}
            aria-hidden="true"
        >
            <path d="m12 3 9 4.5-9 4.5-9-4.5L12 3Z" strokeLinejoin="round" />
            <path d="m3 12 9 4.5 9-4.5M3 16.5 12 21l9-4.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
    );
}
