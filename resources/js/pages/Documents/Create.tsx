import { Head, Link, useForm } from '@inertiajs/react';
import type { ChangeEvent, FormEvent } from 'react';
import AppLayout from '../../components/AppLayout';

const inputClass =
    'mt-1.5 block w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-stone-900 shadow-sm outline-none transition placeholder:text-stone-400 focus:border-stone-900 focus:ring-2 focus:ring-stone-900/10';

export default function Create() {
    const { data, setData, post, processing, errors, progress } = useForm<{
        title: string;
        content: string;
        file: File | null;
    }>({
        title: '',
        content: '',
        file: null,
    });

    function submit(event: FormEvent) {
        event.preventDefault();
        post('/documents', {
            forceFormData: true,
            preserveScroll: true,
        });
    }

    function chooseFile(event: ChangeEvent<HTMLInputElement>) {
        const file = event.target.files?.[0] ?? null;
        setData((current) => ({
            ...current,
            file,
            title: current.title || (file ? file.name.replace(/\.(md|markdown|txt)$/i, '').replace(/[-_]+/g, ' ') : ''),
        }));
    }

    return (
        <>
            <Head title="Add document" />
            <AppLayout>
                <div className="mx-auto max-w-3xl space-y-6">
                    <header>
                        <Link href="/documents" className="text-sm font-medium text-stone-500 hover:text-stone-900">
                            ← Back to documents
                        </Link>
                        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-stone-950">Add a document</h1>
                        <p className="mt-2 text-sm text-stone-500">
                            Paste Markdown or plain text, or upload a .md or .txt file. Atlas splits it into searchable
                            passages and embeds them in the background.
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
                                placeholder="Onboarding handbook"
                                className={inputClass}
                            />
                            {errors.title && <p className="mt-1.5 text-sm text-rose-600">{errors.title}</p>}
                        </div>

                        <div>
                            <label htmlFor="file" className="block text-sm font-medium text-stone-700">
                                Upload a file <span className="font-normal text-stone-400">(optional)</span>
                            </label>
                            <input
                                id="file"
                                type="file"
                                name="file"
                                accept=".md,.markdown,.txt,text/markdown,text/plain"
                                onChange={chooseFile}
                                className="mt-1.5 block w-full cursor-pointer rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-stone-600 file:mr-3 file:rounded-lg file:border-0 file:bg-stone-900 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-white hover:file:bg-stone-800"
                            />
                            <p className="mt-1.5 text-xs text-stone-500">
                                If a file is uploaded, its contents replace the text below. Maximum 2 MB.
                            </p>
                            {errors.file && <p className="mt-1.5 text-sm text-rose-600">{errors.file}</p>}
                            {progress && progress.percentage !== undefined && progress.percentage < 100 && (
                                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-stone-100">
                                    <div
                                        className="h-full rounded-full bg-stone-900 transition-all"
                                        style={{ width: `${progress.percentage}%` }}
                                    />
                                </div>
                            )}
                        </div>

                        <div className="flex items-center gap-3 text-xs font-medium tracking-wide text-stone-400 uppercase">
                            <span className="h-px flex-1 bg-stone-200" />
                            or paste text
                            <span className="h-px flex-1 bg-stone-200" />
                        </div>

                        <div>
                            <label htmlFor="content" className="block text-sm font-medium text-stone-700">
                                Content
                            </label>
                            <textarea
                                id="content"
                                name="content"
                                rows={14}
                                value={data.content}
                                onChange={(event) => setData('content', event.target.value)}
                                placeholder="Paste your notes, runbook, or documentation here…"
                                className={`${inputClass} font-mono leading-6`}
                            />
                            {errors.content && <p className="mt-1.5 text-sm text-rose-600">{errors.content}</p>}
                        </div>

                        <div className="flex items-center justify-end gap-3 border-t border-stone-100 pt-5">
                            <Link
                                href="/documents"
                                className="rounded-xl px-4 py-2.5 text-sm font-semibold text-stone-600 transition hover:bg-stone-100 hover:text-stone-900"
                            >
                                Cancel
                            </Link>
                            <button
                                type="submit"
                                disabled={processing}
                                className="inline-flex items-center gap-2 rounded-xl bg-stone-900 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-stone-800 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                {processing ? 'Saving…' : 'Save and index'}
                            </button>
                        </div>
                    </form>
                </div>
            </AppLayout>
        </>
    );
}
