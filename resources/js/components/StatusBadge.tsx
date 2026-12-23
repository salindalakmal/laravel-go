import type { DocumentStatus } from '../types';

const styles: Record<DocumentStatus, string> = {
    ready: 'bg-emerald-50 text-emerald-700 ring-emerald-600/15',
    pending: 'bg-amber-50 text-amber-700 ring-amber-600/15',
    failed: 'bg-rose-50 text-rose-700 ring-rose-600/15',
};

const labels: Record<DocumentStatus, string> = {
    ready: 'Ready',
    pending: 'Indexing',
    failed: 'Failed',
};

export default function StatusBadge({ status }: { status: DocumentStatus }) {
    return (
        <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${styles[status]}`}
        >
            <span
                className={`h-1.5 w-1.5 rounded-full ${
                    status === 'ready' ? 'bg-emerald-500' : status === 'pending' ? 'bg-amber-500' : 'bg-rose-500'
                }`}
            />
            {labels[status]}
        </span>
    );
}
