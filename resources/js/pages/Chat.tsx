import { Head, Link, router } from '@inertiajs/react';
import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import AppLayout from '../components/AppLayout';
import { xsrfToken } from '../lib/http';
import { formatDate } from '../types';

interface Conversation {
    id: string;
    title: string;
    created_at: string;
    updated_at: string;
}

interface ChatMessage {
    role: 'user' | 'assistant';
    content: string;
}

interface Props {
    conversations: Conversation[];
    activeConversationId: string;
    messages: ChatMessage[];
}

const suggestions = [
    'Summarize my most recent document.',
    'What are the key steps in my onboarding guide?',
    'Which of my documents mention security?',
];

export default function Chat({ conversations, activeConversationId, messages }: Props) {
    const [input, setInput] = useState('');
    const [localMessages, setLocalMessages] = useState<ChatMessage[]>(messages);
    const [streaming, setStreaming] = useState(false);
    const [waiting, setWaiting] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const endRef = useRef<HTMLDivElement | null>(null);

    useEffect(() => {
        setLocalMessages(messages);
        setError(null);
    }, [messages, activeConversationId]);

    useEffect(() => {
        endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }, [localMessages, waiting]);

    async function send(text: string) {
        const message = text.trim();
        if (!message || streaming) {
            return;
        }

        setError(null);
        setInput('');
        setStreaming(true);
        setWaiting(true);
        setLocalMessages((current) => [
            ...current,
            { role: 'user', content: message },
            { role: 'assistant', content: '' },
        ]);

        let assistantText = '';
        let completed = false;

        function updateAssistant() {
            setLocalMessages((current) => {
                const next = [...current];
                const last = next[next.length - 1];
                if (last && last.role === 'assistant') {
                    next[next.length - 1] = { ...last, content: assistantText };
                }
                return next;
            });
        }

        function handleEvent(block: string) {
            let event = 'message';
            const dataLines: string[] = [];

            for (const line of block.split(/\r?\n/)) {
                if (line.startsWith('event:')) {
                    event = line.slice(6).trim();
                } else if (line.startsWith('data:')) {
                    dataLines.push(line.slice(5).trimStart());
                }
            }

            if (dataLines.length === 0) {
                return;
            }

            const raw = dataLines.join('\n');
            let payload: Record<string, unknown>;
            try {
                payload = JSON.parse(raw) as Record<string, unknown>;
            } catch {
                return;
            }

            if (event === 'text_delta' && typeof payload.delta === 'string') {
                setWaiting(false);
                assistantText += payload.delta;
                updateAssistant();
            } else if (event === 'tool_call') {
                setWaiting(false);
            } else if (event === 'error') {
                setWaiting(false);
                setError(
                    typeof payload.message === 'string'
                        ? payload.message
                        : 'The assistant could not complete that request.',
                );
            } else if (event === 'stream_end') {
                completed = true;
                const conversationId = typeof payload.conversation_id === 'string' ? payload.conversation_id : '';
                if (typeof payload.text === 'string' && payload.text.length > 0) {
                    assistantText = payload.text;
                    updateAssistant();
                }
                if (conversationId && conversationId !== activeConversationId) {
                    router.get(
                        '/chat',
                        { conversation: conversationId },
                        {
                            preserveState: true,
                            preserveScroll: true,
                            replace: true,
                            onSuccess: () => {},
                        },
                    );
                } else {
                    router.reload({ only: ['conversations'] });
                }
            }
        }

        try {
            const response = await fetch('/chat', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Accept: 'text/event-stream',
                    'X-Requested-With': 'XMLHttpRequest',
                    'X-XSRF-TOKEN': xsrfToken(),
                },
                body: JSON.stringify({
                    message,
                    conversation_id: activeConversationId || '',
                }),
            });

            if (!response.ok || !response.body) {
                let detail = `Request failed (${response.status}).`;
                try {
                    const body = (await response.json()) as { message?: string; errors?: Record<string, string[]> };
                    const firstError = body.errors ? Object.values(body.errors)[0]?.[0] : undefined;
                    detail = firstError ?? body.message ?? detail;
                } catch {
                    // keep the status-based message
                }
                setError(detail);
                setLocalMessages((current) => {
                    const next = [...current];
                    if (next.length >= 2 && next[next.length - 1].content === '') {
                        next.pop();
                    }
                    return next;
                });
                return;
            }

            const reader = response.body.getReader();
            const decoder = new TextDecoder();
            let buffer = '';

            while (true) {
                const { done, value } = await reader.read();
                if (done) {
                    break;
                }

                buffer += decoder.decode(value, { stream: true });
                let boundary = buffer.indexOf('\n\n');
                while (boundary !== -1) {
                    handleEvent(buffer.slice(0, boundary));
                    buffer = buffer.slice(boundary + 2);
                    boundary = buffer.indexOf('\n\n');
                }
            }

            buffer += decoder.decode();
            if (buffer.trim() !== '') {
                handleEvent(buffer);
            }

            if (!completed) {
                setLocalMessages((current) => {
                    const next = [...current];
                    const last = next[next.length - 1];
                    if (last && last.role === 'assistant' && last.content === '') {
                        next.pop();
                    }
                    return next;
                });
            }
        } catch {
            setError('Could not reach the assistant. Check your connection and try again.');
            setLocalMessages((current) => {
                const next = [...current];
                const last = next[next.length - 1];
                if (last && last.role === 'assistant' && last.content === '') {
                    next.pop();
                }
                return next;
            });
        } finally {
            setStreaming(false);
            setWaiting(false);
        }
    }

    function submit(event: FormEvent) {
        event.preventDefault();
        void send(input);
    }

    function keyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
        if (event.key === 'Enter' && !event.shiftKey) {
            event.preventDefault();
            void send(input);
        }
    }

    function removeConversation(conversation: Conversation) {
        if (window.confirm(`Delete “${conversation.title || 'this conversation'}”?`)) {
            router.delete(`/chat/${conversation.id}`, { preserveScroll: true });
        }
    }

    return (
        <>
            <Head title="Ask AI" />
            <AppLayout>
                <div className="space-y-6">
                    <header>
                        <p className="text-sm font-medium text-stone-500">Ask AI</p>
                        <h1 className="mt-1 text-3xl font-semibold tracking-tight text-stone-950">
                            Chat with your library
                        </h1>
                        <p className="mt-2 text-sm text-stone-500">
                            Atlas searches your indexed documents and answers using the passages it finds.
                        </p>
                    </header>

                    <div className="grid overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm shadow-stone-900/[0.03] lg:grid-cols-[260px_1fr]">
                        <aside className="flex max-h-56 flex-col border-b border-stone-200 bg-stone-50/70 lg:max-h-none lg:border-r lg:border-b-0">
                            <div className="p-3">
                                <Link
                                    href="/chat"
                                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-stone-900 px-3 py-2.5 text-sm font-semibold text-white transition hover:bg-stone-800"
                                >
                                    <PlusIcon className="h-4 w-4" />
                                    New conversation
                                </Link>
                            </div>

                            <div className="min-h-0 flex-1 overflow-y-auto px-2 pb-3">
                                {conversations.length === 0 ? (
                                    <p className="px-2 py-4 text-xs leading-5 text-stone-500">
                                        No conversations yet. Ask your first question to save a thread here.
                                    </p>
                                ) : (
                                    <ul className="space-y-1">
                                        {conversations.map((conversation) => {
                                            const active = conversation.id === activeConversationId;
                                            return (
                                                <li key={conversation.id} className="group relative">
                                                    <Link
                                                        href={`/chat?conversation=${encodeURIComponent(conversation.id)}`}
                                                        preserveState
                                                        className={`block rounded-xl px-3 py-2.5 pr-9 text-left transition ${
                                                            active
                                                                ? 'bg-white text-stone-900 shadow-sm ring-1 ring-stone-200'
                                                                : 'text-stone-600 hover:bg-white/70 hover:text-stone-900'
                                                        }`}
                                                    >
                                                        <span className="block truncate text-sm font-medium">
                                                            {conversation.title || 'New conversation'}
                                                        </span>
                                                        <span className="mt-0.5 block text-[11px] text-stone-400">
                                                            {formatDate(conversation.updated_at)}
                                                        </span>
                                                    </Link>
                                                    <button
                                                        type="button"
                                                        onClick={() => removeConversation(conversation)}
                                                        aria-label={`Delete ${conversation.title || 'conversation'}`}
                                                        className="absolute top-1/2 right-2 -translate-y-1/2 rounded-md p-1 text-stone-400 opacity-0 transition group-hover:opacity-100 hover:bg-rose-50 hover:text-rose-600 focus:opacity-100"
                                                    >
                                                        <TrashIcon className="h-3.5 w-3.5" />
                                                    </button>
                                                </li>
                                            );
                                        })}
                                    </ul>
                                )}
                            </div>
                        </aside>

                        <section className="flex min-h-[540px] flex-col">
                            <div className="flex-1 overflow-y-auto px-4 py-6 sm:px-6">
                                {localMessages.length === 0 ? (
                                    <div className="mx-auto flex h-full max-w-lg flex-col items-center justify-center py-10 text-center">
                                        <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-stone-900 text-amber-300">
                                            <SparkIcon className="h-6 w-6" />
                                        </span>
                                        <h2 className="mt-4 text-lg font-semibold text-stone-900">
                                            What would you like to know?
                                        </h2>
                                        <p className="mt-1.5 text-sm leading-6 text-stone-500">
                                            Answers are grounded in your own documents. If nothing relevant is indexed,
                                            Atlas will say so rather than guess.
                                        </p>
                                        <div className="mt-5 flex flex-wrap justify-center gap-2">
                                            {suggestions.map((suggestion) => (
                                                <button
                                                    key={suggestion}
                                                    type="button"
                                                    onClick={() => setInput(suggestion)}
                                                    className="rounded-full border border-stone-200 bg-white px-3 py-1.5 text-xs font-medium text-stone-600 transition hover:border-stone-300 hover:text-stone-900"
                                                >
                                                    {suggestion}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                ) : (
                                    <div className="mx-auto max-w-3xl space-y-5">
                                        {localMessages.map((message, index) => {
                                            const isUser = message.role === 'user';
                                            const isPendingAssistant =
                                                !isUser && message.content === '' && index === localMessages.length - 1;

                                            return (
                                                <div
                                                    key={index}
                                                    className={`flex gap-3 ${isUser ? 'justify-end' : 'justify-start'}`}
                                                >
                                                    {!isUser && (
                                                        <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-stone-900 text-amber-300">
                                                            <SparkIcon className="h-4 w-4" />
                                                        </span>
                                                    )}
                                                    <div
                                                        className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-7 ${
                                                            isUser
                                                                ? 'bg-stone-900 text-white'
                                                                : 'border border-stone-200 bg-stone-50 text-stone-800'
                                                        }`}
                                                    >
                                                        {isPendingAssistant ? (
                                                            <span className="flex items-center gap-2 text-stone-500">
                                                                <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-stone-400 [animation-delay:-0.2s]" />
                                                                <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-stone-400 [animation-delay:-0.1s]" />
                                                                <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-stone-400" />
                                                                <span className="ml-1">
                                                                    {waiting
                                                                        ? 'Searching your documents…'
                                                                        : 'Thinking…'}
                                                                </span>
                                                            </span>
                                                        ) : (
                                                            <div className="whitespace-pre-wrap">{message.content}</div>
                                                        )}
                                                    </div>
                                                </div>
                                            );
                                        })}
                                        <div ref={endRef} />
                                    </div>
                                )}
                            </div>

                            <div className="border-t border-stone-200 bg-white px-4 py-4 sm:px-6">
                                {error && (
                                    <div className="mb-3 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-800">
                                        {error}
                                    </div>
                                )}
                                <form onSubmit={submit} className="mx-auto flex max-w-3xl items-end gap-3">
                                    <label htmlFor="chat-message" className="sr-only">
                                        Message
                                    </label>
                                    <textarea
                                        id="chat-message"
                                        rows={1}
                                        value={input}
                                        onChange={(event) => setInput(event.target.value)}
                                        onKeyDown={keyDown}
                                        placeholder="Ask a question about your documents…"
                                        className="max-h-40 min-h-[46px] flex-1 resize-y rounded-xl border border-stone-300 bg-white px-3.5 py-3 text-sm text-stone-900 shadow-sm outline-none transition placeholder:text-stone-400 focus:border-stone-900 focus:ring-2 focus:ring-stone-900/10"
                                    />
                                    <button
                                        type="submit"
                                        disabled={streaming || input.trim() === ''}
                                        className="flex h-[46px] shrink-0 items-center justify-center gap-2 rounded-xl bg-stone-900 px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-stone-800 disabled:cursor-not-allowed disabled:opacity-50"
                                    >
                                        {streaming ? 'Answering…' : 'Send'}
                                        <ArrowIcon className="h-4 w-4" />
                                    </button>
                                </form>
                                <p className="mx-auto mt-2 max-w-3xl text-xs text-stone-400">
                                    Press Enter to send, Shift + Enter for a new line.
                                </p>
                            </div>
                        </section>
                    </div>
                </div>
            </AppLayout>
        </>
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

function TrashIcon({ className }: { className?: string }) {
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
                d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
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
