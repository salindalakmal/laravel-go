import { Link, usePage } from '@inertiajs/react';
import { useEffect, useState, type ReactNode } from 'react';
import type { SharedPageProps } from '../types';

const navigation = [
    { href: '/dashboard', label: 'Dashboard', icon: DashboardIcon },
    { href: '/documents', label: 'Documents', icon: DocumentIcon },
    { href: '/chat', label: 'Ask AI', icon: SparkIcon },
];

export default function AppLayout({ children }: { children: ReactNode }) {
    const page = usePage<SharedPageProps>();
    const user = page.props.auth.user;
    const path = page.url.split('?')[0];
    const [toastVisible, setToastVisible] = useState(false);
    const toast = page.flash?.toast;

    useEffect(() => {
        if (typeof toast !== 'string') {
            setToastVisible(false);
            return;
        }

        setToastVisible(true);
        const timer = window.setTimeout(() => setToastVisible(false), 4500);

        return () => window.clearTimeout(timer);
    }, [toast]);

    const initials = (user?.name ?? '')
        .split(' ')
        .map((part) => part[0])
        .join('')
        .slice(0, 2)
        .toUpperCase();

    return (
        <div className="min-h-screen bg-[#f6f4ef] text-stone-900">
            <div className="flex min-h-screen">
                <aside className="hidden w-64 shrink-0 flex-col bg-[#1c1917] px-4 py-6 text-stone-300 lg:flex">
                    <Link href="/dashboard" className="flex items-center gap-3 px-2">
                        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-400 text-stone-950 shadow-lg shadow-amber-400/10">
                            <StackIcon className="h-5 w-5" />
                        </span>
                        <span>
                            <span className="block text-base font-semibold tracking-tight text-white">Atlas</span>
                            <span className="block text-[11px] tracking-wide text-stone-500 uppercase">
                                AI Knowledge Base
                            </span>
                        </span>
                    </Link>

                    <Link
                        href="/documents/create"
                        className="mt-8 flex items-center justify-center gap-2 rounded-xl bg-white px-3 py-2.5 text-sm font-semibold text-stone-900 shadow-sm transition hover:bg-amber-50"
                    >
                        <PlusIcon className="h-4 w-4" />
                        Add document
                    </Link>

                    <nav className="mt-6 flex flex-1 flex-col gap-1">
                        {navigation.map((item) => {
                            const active =
                                item.href === '/dashboard'
                                    ? path === '/dashboard'
                                    : path === item.href || path.startsWith(`${item.href}/`);
                            const Icon = item.icon;

                            return (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                                        active
                                            ? 'bg-white/10 text-white'
                                            : 'text-stone-400 hover:bg-white/5 hover:text-stone-100'
                                    }`}
                                >
                                    <Icon className={`h-4.5 w-4.5 ${active ? 'text-amber-300' : ''}`} />
                                    {item.label}
                                </Link>
                            );
                        })}
                    </nav>

                    <div className="mt-6 rounded-2xl border border-white/10 bg-white/[0.04] p-3">
                        <div className="flex items-center gap-3">
                            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-amber-400/15 text-xs font-semibold text-amber-200">
                                {initials || 'U'}
                            </span>
                            <div className="min-w-0">
                                <p className="truncate text-sm font-medium text-white">{user?.name}</p>
                                <p className="truncate text-xs text-stone-500">{user?.email}</p>
                            </div>
                        </div>
                        <Link
                            href="/logout"
                            method="post"
                            as="button"
                            className="mt-3 w-full rounded-lg border border-white/10 px-3 py-1.5 text-xs font-medium text-stone-300 transition hover:border-white/20 hover:bg-white/5 hover:text-white"
                        >
                            Log out
                        </Link>
                    </div>
                </aside>

                <div className="flex min-w-0 flex-1 flex-col">
                    <header className="border-b border-stone-200/80 bg-[#f6f4ef]/90 px-4 py-3 backdrop-blur lg:hidden">
                        <div className="flex items-center justify-between gap-4">
                            <Link href="/dashboard" className="flex items-center gap-2">
                                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-stone-900 text-amber-300">
                                    <StackIcon className="h-4.5 w-4.5" />
                                </span>
                                <span className="text-sm font-semibold tracking-tight">Atlas</span>
                            </Link>
                            <div className="flex items-center gap-2">
                                <span className="max-w-28 truncate text-xs text-stone-500">{user?.name}</span>
                                <Link
                                    href="/logout"
                                    method="post"
                                    as="button"
                                    className="rounded-lg border border-stone-300 px-2.5 py-1 text-xs font-medium text-stone-600 hover:bg-white"
                                >
                                    Log out
                                </Link>
                            </div>
                        </div>
                        <nav className="mt-3 flex gap-1 overflow-x-auto">
                            {navigation.map((item) => {
                                const active =
                                    item.href === '/dashboard'
                                        ? path === '/dashboard'
                                        : path === item.href || path.startsWith(`${item.href}/`);
                                const Icon = item.icon;

                                return (
                                    <Link
                                        key={item.href}
                                        href={item.href}
                                        className={`flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium ${
                                            active ? 'bg-stone-900 text-white' : 'text-stone-600 hover:bg-stone-200/70'
                                        }`}
                                    >
                                        <Icon className="h-3.5 w-3.5" />
                                        {item.label}
                                    </Link>
                                );
                            })}
                        </nav>
                    </header>

                    <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 lg:px-10 lg:py-10">
                        {children}
                    </main>
                </div>
            </div>

            {toastVisible && typeof toast === 'string' && (
                <div
                    role="status"
                    className="fixed top-4 right-4 z-50 flex max-w-sm items-start gap-2.5 rounded-xl border border-stone-200 bg-white px-4 py-3 text-sm text-stone-700 shadow-xl shadow-stone-900/10"
                >
                    <span className="mt-0.5 flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                        <CheckIcon className="h-3 w-3" />
                    </span>
                    {toast}
                </div>
            )}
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

function DashboardIcon({ className }: { className?: string }) {
    return (
        <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            className={className}
            aria-hidden="true"
        >
            <rect x="3" y="3" width="7" height="7" rx="1.5" />
            <rect x="14" y="3" width="7" height="7" rx="1.5" />
            <rect x="3" y="14" width="7" height="7" rx="1.5" />
            <rect x="14" y="14" width="7" height="7" rx="1.5" />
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

function CheckIcon({ className }: { className?: string }) {
    return (
        <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.4"
            className={className}
            aria-hidden="true"
        >
            <path d="m5 12 4.5 4.5L19 7" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
    );
}
