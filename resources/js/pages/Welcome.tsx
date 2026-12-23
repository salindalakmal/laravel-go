import { Head, Link, usePage } from '@inertiajs/react';
import type { SharedPageProps } from '../types';

interface Props {
    laravelVersion: string;
}

const features = [
    {
        title: 'Bring your own documents',
        copy: 'Paste Markdown or plain text, or upload a .md or .txt file. Notes, runbooks, and policies all belong here.',
        icon: DocumentIcon,
        tone: 'bg-stone-900',
    },
    {
        title: 'Indexed in the background',
        copy: 'Atlas splits each document into searchable passages and embeds them, so your library is ready before you ask.',
        icon: LayersIcon,
        tone: 'bg-emerald-600',
    },
    {
        title: 'Answers with receipts',
        copy: 'Chat searches your passages first, then answers using what it found. Every conversation stays saved.',
        icon: SparkIcon,
        tone: 'bg-amber-500',
    },
];

const steps = [
    ['01', 'Add documents', 'Paste content or upload a file. Indexing runs on a queue.'],
    ['02', 'Ask in plain language', 'Questions are matched against your own indexed passages.'],
    ['03', 'Keep the thread', 'Follow-ups and history stay attached to your account only.'],
];

export default function Welcome({ laravelVersion }: Props) {
    const user = usePage<SharedPageProps>().props.auth.user;

    return (
        <>
            <Head title="Atlas — AI Knowledge Base" />
            <div className="min-h-screen bg-[#f6f4ef] text-stone-900">
                <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-5 py-6 sm:px-8">
                    <Link href="/" className="flex items-center gap-3">
                        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-400 text-stone-950 shadow-lg shadow-amber-400/15">
                            <StackIcon className="h-5 w-5" />
                        </span>
                        <span>
                            <span className="block text-base font-semibold tracking-tight text-stone-950">Atlas</span>
                            <span className="block text-[11px] tracking-wide text-stone-500 uppercase">
                                AI Knowledge Base
                            </span>
                        </span>
                    </Link>

                    <nav className="flex items-center gap-2 sm:gap-3">
                        {user ? (
                            <Link
                                href="/dashboard"
                                className="inline-flex items-center gap-2 rounded-xl bg-stone-900 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-stone-800"
                            >
                                Open dashboard
                                <ArrowIcon className="h-4 w-4" />
                            </Link>
                        ) : (
                            <>
                                <Link
                                    href="/login"
                                    className="rounded-xl px-3.5 py-2.5 text-sm font-medium text-stone-600 transition hover:bg-stone-200/60 hover:text-stone-900"
                                >
                                    Log in
                                </Link>
                                <Link
                                    href="/register"
                                    className="inline-flex items-center gap-2 rounded-xl bg-stone-900 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-stone-800"
                                >
                                    Get started
                                    <ArrowIcon className="h-4 w-4" />
                                </Link>
                            </>
                        )}
                    </nav>
                </header>

                <main>
                    <section className="mx-auto grid w-full max-w-6xl items-center gap-12 px-5 pt-8 pb-20 sm:px-8 lg:grid-cols-[1.05fr_0.95fr] lg:pt-14 lg:pb-28">
                        <div>
                            <span className="inline-flex items-center gap-2 rounded-full border border-stone-200 bg-white px-3 py-1 text-xs font-medium text-stone-600 shadow-sm">
                                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                                Private AI knowledge base
                            </span>

                            <h1 className="mt-6 text-4xl leading-[1.08] font-semibold tracking-tight text-stone-950 sm:text-5xl lg:text-6xl">
                                Your notes, finally{' '}
                                <span className="font-serif font-normal text-amber-600 italic">answer back.</span>
                            </h1>

                            <p className="mt-6 max-w-xl text-base leading-7 text-stone-600">
                                Turn the documents you already trust into a private assistant. Atlas indexes your
                                material, finds the relevant passages, and answers questions with your own words as the
                                source.
                            </p>

                            <div className="mt-8 flex flex-wrap items-center gap-3">
                                {user ? (
                                    <>
                                        <Link
                                            href="/documents/create"
                                            className="inline-flex items-center gap-2 rounded-xl bg-stone-900 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-stone-800"
                                        >
                                            <PlusIcon className="h-4 w-4" />
                                            Add a document
                                        </Link>
                                        <Link
                                            href="/chat"
                                            className="inline-flex items-center gap-2 rounded-xl border border-stone-300 bg-white px-5 py-3 text-sm font-semibold text-stone-800 shadow-sm transition hover:border-stone-400 hover:bg-stone-50"
                                        >
                                            <SparkIcon className="h-4 w-4 text-amber-600" />
                                            Ask your library
                                        </Link>
                                    </>
                                ) : (
                                    <>
                                        <Link
                                            href="/register"
                                            className="inline-flex items-center gap-2 rounded-xl bg-stone-900 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-stone-800"
                                        >
                                            Create your library
                                            <ArrowIcon className="h-4 w-4" />
                                        </Link>
                                        <Link
                                            href="/login"
                                            className="inline-flex items-center gap-2 rounded-xl border border-stone-300 bg-white px-5 py-3 text-sm font-semibold text-stone-800 shadow-sm transition hover:border-stone-400 hover:bg-stone-50"
                                        >
                                            Log in
                                        </Link>
                                    </>
                                )}
                            </div>

                            <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-stone-500">
                                <li className="flex items-center gap-2">
                                    <CheckIcon className="h-4 w-4 text-emerald-600" />
                                    Documents scoped to your account
                                </li>
                                <li className="flex items-center gap-2">
                                    <CheckIcon className="h-4 w-4 text-emerald-600" />
                                    Streaming answers over SSE
                                </li>
                            </ul>
                        </div>

                        <div className="relative overflow-hidden rounded-3xl bg-[#1c1917] p-6 text-stone-300 shadow-[0_30px_80px_-30px_rgba(28,25,23,0.55)] sm:p-8">
                            <div className="pointer-events-none absolute -top-24 -right-20 h-64 w-64 rounded-full bg-amber-400/15 blur-3xl" />
                            <div className="pointer-events-none absolute -bottom-28 -left-16 h-64 w-64 rounded-full bg-emerald-400/10 blur-3xl" />

                            <div className="relative">
                                <div className="flex items-center justify-between gap-4">
                                    <div className="flex items-center gap-2.5">
                                        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-400 text-stone-950">
                                            <SparkIcon className="h-4 w-4" />
                                        </span>
                                        <div>
                                            <p className="text-xs font-semibold text-white">Ask AI</p>
                                            <p className="text-[11px] text-stone-500">search_knowledge_base</p>
                                        </div>
                                    </div>
                                    <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/20 bg-emerald-400/10 px-2.5 py-1 text-[11px] font-medium text-emerald-300">
                                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                                        Grounded
                                    </span>
                                </div>

                                <div className="mt-6 flex justify-end">
                                    <p className="max-w-[85%] rounded-2xl rounded-br-md bg-white px-4 py-2.5 text-sm leading-6 text-stone-900">
                                        How often should we rotate production credentials?
                                    </p>
                                </div>

                                <div className="mt-4 max-w-[92%]">
                                    <div className="inline-flex items-center gap-2 rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1.5 font-mono text-[11px] text-stone-400">
                                        <SearchIcon className="h-3.5 w-3.5 text-amber-300" />
                                        search_knowledge_base
                                        <span className="text-stone-600">·</span>
                                        <span className="text-emerald-300">2 matches</span>
                                    </div>

                                    <p className="mt-4 font-serif text-xl leading-relaxed text-white sm:text-2xl">
                                        Rotate credentials every 90 days, and revoke the previous pair right after each
                                        deploy.
                                    </p>

                                    <div className="mt-5 space-y-2">
                                        {[
                                            ['Security policy', '“Rotate credentials every 90 days…”'],
                                            ['Deployment runbook', '“Revoke the old keys after cutover.”'],
                                        ].map(([title, quote]) => (
                                            <div
                                                key={title}
                                                className="flex items-start gap-3 rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2.5"
                                            >
                                                <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-white/5 text-stone-400">
                                                    <DocumentIcon className="h-3.5 w-3.5" />
                                                </span>
                                                <div className="min-w-0">
                                                    <p className="truncate text-xs font-medium text-stone-200">
                                                        {title}
                                                    </p>
                                                    <p className="truncate text-xs text-stone-500">{quote}</p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </section>

                    <section className="border-y border-stone-200/80 bg-white/60">
                        <div className="mx-auto w-full max-w-6xl px-5 py-16 sm:px-8">
                            <div className="max-w-2xl">
                                <p className="text-sm font-medium text-stone-500">What you get</p>
                                <h2 className="mt-2 text-3xl font-semibold tracking-tight text-stone-950">
                                    A searchable memory for the work you already do.
                                </h2>
                            </div>

                            <div className="mt-10 grid gap-4 sm:grid-cols-3">
                                {features.map((feature) => {
                                    const Icon = feature.icon;

                                    return (
                                        <div
                                            key={feature.title}
                                            className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm shadow-stone-900/[0.03]"
                                        >
                                            <span
                                                className={`flex h-10 w-10 items-center justify-center rounded-xl text-white ${feature.tone}`}
                                            >
                                                <Icon className="h-5 w-5" />
                                            </span>
                                            <h3 className="mt-4 text-sm font-semibold text-stone-900">
                                                {feature.title}
                                            </h3>
                                            <p className="mt-2 text-sm leading-6 text-stone-500">{feature.copy}</p>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    </section>

                    <section className="mx-auto grid w-full max-w-6xl gap-8 px-5 py-16 sm:px-8 lg:grid-cols-[0.9fr_1.1fr] lg:py-20">
                        <div>
                            <p className="text-sm font-medium text-stone-500">How it works</p>
                            <h2 className="mt-2 font-serif text-3xl leading-snug text-stone-950 sm:text-4xl">
                                From scattered notes to dependable answers in three steps.
                            </h2>
                            <p className="mt-4 max-w-md text-sm leading-6 text-stone-500">
                                Private by default. Every document, chunk, and conversation is scoped to the account
                                that created it.
                            </p>
                        </div>

                        <ol className="divide-y divide-stone-200 rounded-2xl border border-stone-200 bg-white shadow-sm shadow-stone-900/[0.03]">
                            {steps.map(([step, heading, copy]) => (
                                <li key={step} className="flex gap-4 px-5 py-5 sm:px-6">
                                    <span className="mt-0.5 font-mono text-xs text-amber-600">{step}</span>
                                    <div>
                                        <p className="text-sm font-semibold text-stone-900">{heading}</p>
                                        <p className="mt-1 text-sm leading-6 text-stone-500">{copy}</p>
                                    </div>
                                </li>
                            ))}
                        </ol>
                    </section>

                    {!user && (
                        <section className="mx-auto w-full max-w-6xl px-5 pb-20 sm:px-8">
                            <div className="relative overflow-hidden rounded-3xl bg-[#1c1917] px-6 py-10 text-stone-300 sm:px-10 sm:py-12">
                                <div className="pointer-events-none absolute -top-20 right-0 h-64 w-64 rounded-full bg-amber-400/15 blur-3xl" />
                                <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
                                    <div className="max-w-xl">
                                        <h2 className="font-serif text-2xl leading-snug text-white sm:text-3xl">
                                            Start with the documents you already trust.
                                        </h2>
                                        <p className="mt-2.5 text-sm leading-6 text-stone-400">
                                            Create an account, add a note or upload a Markdown file, and ask your first
                                            question in minutes.
                                        </p>
                                    </div>
                                    <Link
                                        href="/register"
                                        className="inline-flex w-fit shrink-0 items-center gap-2 rounded-xl bg-amber-400 px-5 py-3 text-sm font-semibold text-stone-950 shadow-sm transition hover:bg-amber-300"
                                    >
                                        Create free account
                                        <ArrowIcon className="h-4 w-4" />
                                    </Link>
                                </div>
                            </div>
                        </section>
                    )}
                </main>

                <footer className="border-t border-stone-200/80">
                    <div className="mx-auto flex w-full max-w-6xl flex-col gap-3 px-5 py-6 text-xs text-stone-500 sm:flex-row sm:items-center sm:justify-between sm:px-8">
                        <p>Atlas — AI Knowledge Base</p>
                        <p>Laravel for Go v{laravelVersion}</p>
                    </div>
                </footer>
            </div>
        </>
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

function DocumentIcon({ className }: { className?: string }) {
    return (
        <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            className={className}
            aria-hidden="true"
        >
            <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8l-5-5Z" strokeLinejoin="round" />
            <path d="M14 3v5h5M9 13h6M9 17h4" strokeLinecap="round" />
        </svg>
    );
}

function LayersIcon({ className }: { className?: string }) {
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

function SparkIcon({ className }: { className?: string }) {
    return (
        <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            className={className}
            aria-hidden="true"
        >
            <path
                d="M12 3.5 13.9 9l5.6 1.9-5.6 1.9L12 18.5l-1.9-5.7-5.6-1.9L10.1 9 12 3.5ZM19 3v3M17.5 4.5h3M5 16v3M3.5 17.5h3"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </svg>
    );
}

function SearchIcon({ className }: { className?: string }) {
    return (
        <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            className={className}
            aria-hidden="true"
        >
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" strokeLinecap="round" />
        </svg>
    );
}

function PlusIcon({ className }: { className?: string }) {
    return (
        <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            className={className}
            aria-hidden="true"
        >
            <path d="M12 5v14M5 12h14" strokeLinecap="round" />
        </svg>
    );
}

function CheckIcon({ className }: { className?: string }) {
    return (
        <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            className={className}
            aria-hidden="true"
        >
            <path d="m5 12 4.5 4.5L19 7" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
    );
}

function ArrowIcon({ className }: { className?: string }) {
    return (
        <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            className={className}
            aria-hidden="true"
        >
            <path d="M5 12h14M13 6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
    );
}
