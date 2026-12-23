import { Head, Link, usePage } from '@inertiajs/react';
import AppLayout from '../components/AppLayout';
import StatusBadge from '../components/StatusBadge';
import { formatDate, type DocumentStatus, type SharedPageProps } from '../types';

interface Stats {
    documents: number;
    ready: number;
    pending: number;
    chunks: number;
    conversations: number;
}

interface RecentDocument {
    id: number;
    title: string;
    status: DocumentStatus;
    updated_at: string;
}

interface Props {
    stats: Stats;
    recentDocuments: RecentDocument[];
}

export default function Dashboard({ stats, recentDocuments }: Props) {
    const user = usePage<SharedPageProps>().props.auth.user;
    const firstName = user?.name.split(' ')[0] ?? 'there';

    const cards = [
        {
            label: 'Documents',
            value: stats.documents,
            hint: `${stats.ready} ready to search`,
            icon: DocumentIcon,
            tone: 'bg-stone-900',
        },
        {
            label: 'Indexed chunks',
            value: stats.chunks,
            hint: 'Searchable passages',
            icon: LayersIcon,
            tone: 'bg-emerald-600',
        },
        {
            label: 'Conversations',
            value: stats.conversations,
            hint: 'Saved Q&A threads',
            icon: ChatIcon,
            tone: 'bg-amber-500',
        },
    ];

    return (
        <>
            <Head title="Dashboard" />
            <AppLayout>
                <div className="space-y-8">
                    <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                        <div>
                            <p className="text-sm font-medium text-stone-500">Dashboard</p>
                            <h1 className="mt-1 text-3xl font-semibold tracking-tight text-stone-950">
                                Welcome back, {firstName}.
                            </h1>
                            <p className="mt-2 text-sm text-stone-500">
                                Keep your library fresh, then ask it anything.
                            </p>
                        </div>
                        <Link
                            href="/documents/create"
                            className="inline-flex w-fit items-center gap-2 rounded-xl bg-stone-900 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-stone-800"
                        >
                            <PlusIcon className="h-4 w-4" />
                            Add document
                        </Link>
                    </header>

                    {stats.pending > 0 && (
                        <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3.5 text-sm text-amber-900">
                            <span className="mt-0.5 h-2 w-2 shrink-0 animate-pulse rounded-full bg-amber-500" />
                            <p>
                                <span className="font-semibold">
                                    {stats.pending} {stats.pending === 1 ? 'document is' : 'documents are'} still
                                    indexing.
                                </span>{' '}
                                Make sure a queue worker is running; answers will improve as soon as chunks are ready.
                            </p>
                        </div>
                    )}

                    <section className="grid gap-4 sm:grid-cols-3">
                        {cards.map((card) => {
                            const Icon = card.icon;
                            return (
                                <div
                                    key={card.label}
                                    className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm shadow-stone-900/[0.03]"
                                >
                                    <div className="flex items-start justify-between">
                                        <div>
                                            <p className="text-sm font-medium text-stone-500">{card.label}</p>
                                            <p className="mt-2 text-3xl font-semibold tracking-tight text-stone-950">
                                                {card.value}
                                            </p>
                                        </div>
                                        <span
                                            className={`flex h-10 w-10 items-center justify-center rounded-xl text-white ${card.tone}`}
                                        >
                                            <Icon className="h-5 w-5" />
                                        </span>
                                    </div>
                                    <p className="mt-3 text-xs text-stone-500">{card.hint}</p>
                                </div>
                            );
                        })}
                    </section>

                    <section className="grid gap-6 lg:grid-cols-[1.35fr_1fr]">
                        <div className="rounded-2xl border border-stone-200 bg-white shadow-sm shadow-stone-900/[0.03]">
                            <div className="flex items-center justify-between border-b border-stone-100 px-5 py-4">
                                <div>
                                    <h2 className="text-sm font-semibold text-stone-900">Recently updated</h2>
                                    <p className="mt-0.5 text-xs text-stone-500">
                                        Your latest documents and their indexing state.
                                    </p>
                                </div>
                                <Link
                                    href="/documents"
                                    className="text-xs font-semibold text-stone-600 hover:text-stone-900"
                                >
                                    View all
                                </Link>
                            </div>

                            {recentDocuments.length === 0 ? (
                                <div className="px-5 py-10 text-center">
                                    <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-stone-100 text-stone-500">
                                        <DocumentIcon className="h-6 w-6" />
                                    </span>
                                    <p className="mt-4 text-sm font-medium text-stone-800">No documents yet</p>
                                    <p className="mx-auto mt-1 max-w-sm text-sm text-stone-500">
                                        Add your first note, guide, or Markdown file to start building your searchable
                                        library.
                                    </p>
                                    <Link
                                        href="/documents/create"
                                        className="mt-4 inline-flex items-center gap-1.5 rounded-lg border border-stone-300 px-3 py-1.5 text-xs font-semibold text-stone-700 hover:bg-stone-50"
                                    >
                                        <PlusIcon className="h-3.5 w-3.5" />
                                        Add a document
                                    </Link>
                                </div>
                            ) : (
                                <ul className="divide-y divide-stone-100">
                                    {recentDocuments.map((document) => (
                                        <li key={document.id}>
                                            <Link
                                                href={`/documents/${document.id}`}
                                                className="flex items-center gap-4 px-5 py-3.5 transition hover:bg-stone-50"
                                            >
                                                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-stone-100 text-stone-500">
                                                    <DocumentIcon className="h-4.5 w-4.5" />
                                                </span>
                                                <span className="min-w-0 flex-1">
                                                    <span className="block truncate text-sm font-medium text-stone-900">
                                                        {document.title}
                                                    </span>
                                                    <span className="mt-0.5 block text-xs text-stone-500">
                                                        Updated {formatDate(document.updated_at)}
                                                    </span>
                                                </span>
                                                <StatusBadge status={document.status} />
                                            </Link>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </div>

                        <div className="relative overflow-hidden rounded-2xl bg-[#1c1917] p-6 text-stone-300 shadow-sm">
                            <div className="pointer-events-none absolute -top-16 -right-16 h-48 w-48 rounded-full bg-amber-400/15 blur-2xl" />
                            <div className="relative">
                                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-400 text-stone-950">
                                    <SparkIcon className="h-5 w-5" />
                                </span>
                                <h2 className="mt-5 font-serif text-2xl leading-snug text-white">
                                    Ask your library a question.
                                </h2>
                                <p className="mt-2.5 text-sm leading-6 text-stone-400">
                                    Atlas searches your indexed documents first, then writes an answer using the
                                    passages it finds.
                                </p>
                                <Link
                                    href="/chat"
                                    className="mt-6 inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-stone-900 transition hover:bg-amber-50"
                                >
                                    Start a conversation
                                    <ArrowIcon className="h-4 w-4" />
                                </Link>
                                {stats.ready === 0 && (
                                    <p className="mt-4 text-xs leading-5 text-stone-500">
                                        Tip: add and index at least one document so there is something to search.
                                    </p>
                                )}
                            </div>
                        </div>
                    </section>
                </div>
            </AppLayout>
        </>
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

function ChatIcon({ className }: { className?: string }) {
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
                d="M20 11.5a7.5 7.5 0 0 1-7.5 7.5H8l-4 2v-5.2A7.5 7.5 0 1 1 20 11.5Z"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
            <path d="M8.5 11.5h.01M12 11.5h.01M15.5 11.5h.01" strokeLinecap="round" strokeWidth="2.4" />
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
