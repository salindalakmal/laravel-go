import { Head, Link, router } from '@inertiajs/react';
import AppLayout from '../../components/AppLayout';
import StatusBadge from '../../components/StatusBadge';
import { formatDateTime, type DocumentDetail } from '../../types';

interface Props {
    document: DocumentDetail;
    chunkCount: number;
}

export default function Show({ document, chunkCount }: Props) {
    function destroy() {
        if (window.confirm(`Delete “${document.title}”? This also removes its indexed chunks.`)) {
            router.delete(`/documents/${document.id}`);
        }
    }

    return (
        <>
            <Head title={document.title} />
            <AppLayout>
                <div className="mx-auto max-w-4xl space-y-6">
                    <header>
                        <Link href="/documents" className="text-sm font-medium text-stone-500 hover:text-stone-900">
                            ← Back to documents
                        </Link>
                        <div className="mt-3 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                            <div className="min-w-0">
                                <div className="flex flex-wrap items-center gap-3">
                                    <h1 className="text-3xl font-semibold tracking-tight text-stone-950">
                                        {document.title}
                                    </h1>
                                    <StatusBadge status={document.status} />
                                </div>
                                <p className="mt-2 text-sm text-stone-500">
                                    {chunkCount} {chunkCount === 1 ? 'indexed chunk' : 'indexed chunks'} · Updated{' '}
                                    {formatDateTime(document.updated_at)}
                                </p>
                            </div>
                            <div className="flex shrink-0 items-center gap-2">
                                <Link
                                    href="/chat"
                                    className="rounded-xl border border-stone-300 bg-white px-3.5 py-2 text-sm font-semibold text-stone-700 transition hover:bg-stone-50"
                                >
                                    Ask about this
                                </Link>
                                <Link
                                    href={`/documents/${document.id}/edit`}
                                    className="rounded-xl bg-stone-900 px-3.5 py-2 text-sm font-semibold text-white transition hover:bg-stone-800"
                                >
                                    Edit
                                </Link>
                                <button
                                    type="button"
                                    onClick={destroy}
                                    className="rounded-xl px-3 py-2 text-sm font-semibold text-stone-500 transition hover:bg-rose-50 hover:text-rose-600"
                                >
                                    Delete
                                </button>
                            </div>
                        </div>
                    </header>

                    {document.status === 'pending' && (
                        <div className="flex items-center gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
                            <span className="h-2 w-2 shrink-0 animate-pulse rounded-full bg-amber-500" />
                            This document is queued for indexing. Refresh in a moment once the queue worker has
                            finished.
                        </div>
                    )}

                    {document.status === 'failed' && (
                        <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-900">
                            Indexing failed, so this document won't appear in answers yet. Edit and save it to try
                            again, or check the queue log for details.
                        </div>
                    )}

                    <article className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm shadow-stone-900/[0.03]">
                        <pre className="font-sans text-sm leading-7 whitespace-pre-wrap text-stone-700">
                            {document.content}
                        </pre>
                    </article>
                </div>
            </AppLayout>
        </>
    );
}
