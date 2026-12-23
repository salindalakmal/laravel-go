export interface User {
    id: number;
    name: string;
    email: string;
}

export interface SharedPageProps {
    [key: string]: unknown;
    auth: {
        user: User | null;
    };
}

export type DocumentStatus = 'pending' | 'ready' | 'failed';

export interface DocumentSummary {
    id: number;
    title: string;
    status: DocumentStatus;
    preview: string;
    chunks: number;
    updated_at: string;
    created_at: string;
}

export interface DocumentDetail {
    id: number;
    title: string;
    content: string;
    status: DocumentStatus;
    created_at: string;
    updated_at: string;
}

export function formatDate(value: string): string {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) {
        return value;
    }

    return new Intl.DateTimeFormat('en', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
    }).format(date);
}

export function formatDateTime(value: string): string {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) {
        return value;
    }

    return new Intl.DateTimeFormat('en', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
    }).format(date);
}
