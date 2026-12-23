import { Head, Link, router } from '@inertiajs/react';
import AppLayout from '../../components/AppLayout';
import StatusBadge from '../../components/StatusBadge';
import { formatDate, type DocumentSummary } from '../../types';

export default function Index({ documents }: { documents: DocumentSummary[] }) {
    function destroy(document: DocumentSummary) {
        if (window.confirm(`Delete “${document.title}”? This also removes its indexed chunks.`)) {
            router.delete(`/documents/${document.id}`, { preserveScroll: true });
        }
    }

    return (
        <>
            <Head title="Documents" />
            <AppLayout>
                <div className="space-y-6">
                    <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                        <div>
                            <p className="text-sm font-medium text-stone-500">Library</p>
                            <h1 className="mt-1 text-3xl font-semibold tracking-tight text-stone-950">Documents</h1>
                            <p className="mt-2 text-sm text-stone-500">
                                {documents.length === 0
                                    ? 'Add notes, guides, and reference material for Atlas to search.'
                                    : `${documents.length} ${documents.length === 1 ? 'document' : 'documents'} in your knowledge base.`}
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

                    {documents.length === 0 ? (
                        <div className="rounded-2xl border border-dashed border-stone-300 bg-white/60 px-6 py-16 text-center">
                            <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-stone-900 text-amber-300">
                                <DocumentIcon className="h-7 w-7" />
                            </span>
                            <h2 className="mt-5 text-lg font-semibold text-stone-900">Your library is empty</h2>
                            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-stone-500">
                                Paste Markdown, write a note, or upload a .md or .txt file. Atlas splits it into
                                passages, embeds them, and makes them available to the chat agent.
                            </p>
                            <Link
                                href="/documents/create"
                                className="mt-6 inline-flex items-center gap-2 rounded-xl bg-stone-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-stone-800"
                            >
                                <PlusIcon className="h-4 w-4" />
                                Add your first document
                            </Link>
                        </div>
                    ) : (
                        <div className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm shadow-stone-900/[0.03]">
                            <ul className="divide-y divide-stone-100">
                                {documents.map((document) => (
                                    <li
                                        key={document.id}
                                        className="group flex flex-col gap-4 px-5 py-4 sm:flex-row sm:items-center"
                                    >
                                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-stone-100 text-stone-500">
                                            <DocumentIcon className="h-5 w-5" />
                                        </span>

                                        <div className="min-w-0 flex-1">
                                            <div className="flex flex-wrap items-center gap-2.5">
                                                <Link
                                                    href={`/documents/${document.id}`}
                                                    className="truncate text-sm font-semibold text-stone-900 hover:text-stone-600"
                                                >
                                                    {document.title}
                                                </Link>
                                                <StatusBadge status={document.status} />
                                            </div>
                                            <p className="mt-1 line-clamp-1 text-sm text-stone-500">
                                                {document.preview || 'No preview available.'}
                                            </p>
                                            <p className="mt-1.5 text-xs text-stone-400">
                                                {document.chunks} {document.chunks === 1 ? 'chunk' : 'chunks'} · Updated{' '}
                                                {formatDate(document.updated_at)}
                                            </p>
                                        </div>

                                        <div className="flex shrink-0 items-center gap-2">
                                            <Link
                                                href={`/documents/${document.id}`}
                                                className="rounded-lg border border-stone-300 px-3 py-1.5 text-xs font-semibold text-stone-700 transition hover:bg-stone-50"
                                            >
                                                Open
                                            </Link>
                                            <Link
                                                href={`/documents/${document.id}/edit`}
                                                className="rounded-lg border border-stone-300 px-3 py-1.5 text-xs font-semibold text-stone-700 transition hover:bg-stone-50"
                                            >
                                                Edit
                                            </Link>
                                            <button
                                                type="button"
                                                onClick={() => destroy(document)}
                                                className="rounded-lg px-2.5 py-1.5 text-xs font-semibold text-stone-400 transition hover:bg-rose-50 hover:text-rose-600"
                                            >
                                                Delete
                                            </button>
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}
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
