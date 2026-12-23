import { Head, Link, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import AppLayout from '../../components/AppLayout';
import type { DocumentDetail } from '../../types';

const inputClass =
    'mt-1.5 block w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-stone-900 shadow-sm outline-none transition placeholder:text-stone-400 focus:border-stone-900 focus:ring-2 focus:ring-stone-900/10';

export default function Edit({ document }: { document: DocumentDetail }) {
    const { data, setData, put, processing, errors } = useForm({
        title: document.title,
        content: document.content,
    });

    function submit(event: FormEvent) {
        event.preventDefault();
        put(`/documents/${document.id}`);
    }

    return (
        <>
            <Head title={`Edit ${document.title}`} />
            <AppLayout>
                <div className="mx-auto max-w-3xl space-y-6">
                    <header>
                        <Link
                            href={`/documents/${document.id}`}
                            className="text-sm font-medium text-stone-500 hover:text-stone-900"
                        >
                            ← Back to document
                        </Link>
                        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-stone-950">Edit document</h1>
                        <p className="mt-2 text-sm text-stone-500">
                            Saving changes re-chunks the document and regenerates its embeddings.
                        </p>
                    </header>

                    <form
                        onSubmit={submit}
                        className="space-y-6 rounded-2xl border border-stone-200 bg-white p-6 shadow-sm shadow-stone-900/[0.03]"
                    >
                        <div>
                            <label htmlFor="title" className="block text-sm font-medium text-stone-700">
                                Title
                            </label>
                            <input
                                id="title"
                                type="text"
                                name="title"
                                required
                                value={data.title}
                                onChange={(event) => setData('title', event.target.value)}
                                className={inputClass}
                            />
                            {errors.title && <p className="mt-1.5 text-sm text-rose-600">{errors.title}</p>}
                        </div>

                        <div>
                            <label htmlFor="content" className="block text-sm font-medium text-stone-700">
                                Content
                            </label>
                            <textarea
                                id="content"
                                name="content"
                                rows={18}
                                required
                                value={data.content}
                                onChange={(event) => setData('content', event.target.value)}
                                className={`${inputClass} font-mono leading-6`}
                            />
                            {errors.content && <p className="mt-1.5 text-sm text-rose-600">{errors.content}</p>}
                        </div>

                        <div className="flex items-center justify-end gap-3 border-t border-stone-100 pt-5">
                            <Link
                                href={`/documents/${document.id}`}
                                className="rounded-xl px-4 py-2.5 text-sm font-semibold text-stone-600 transition hover:bg-stone-100 hover:text-stone-900"
                            >
                                Cancel
                            </Link>
                            <button
                                type="submit"
                                disabled={processing}
                                className="inline-flex items-center gap-2 rounded-xl bg-stone-900 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-stone-800 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                {processing ? 'Saving…' : 'Save changes'}
                            </button>
                        </div>
                    </form>
                </div>
            </AppLayout>
        </>
    );
}
