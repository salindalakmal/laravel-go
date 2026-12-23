import { Head, Link, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import AuthLayout from '../../components/AuthLayout';

const inputClass =
    'mt-1.5 block w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-stone-900 shadow-sm outline-none transition placeholder:text-stone-400 focus:border-stone-900 focus:ring-2 focus:ring-stone-900/10';

export default function Register() {
    const { data, setData, post, processing, errors, reset } = useForm({
        name: '',
        email: '',
        password: '',
        password_confirmation: '',
    });

    function submit(event: FormEvent) {
        event.preventDefault();
        post('/register', {
            onFinish: () => reset('password', 'password_confirmation'),
        });
    }

    return (
        <>
            <Head title="Create account" />
            <AuthLayout
                title="Create your workspace"
                subtitle="Start a private knowledge base and turn your documents into something you can ask."
                footer={
                    <>
                        Already have an account?{' '}
                        <Link
                            href="/login"
                            className="font-semibold text-stone-900 underline decoration-amber-400 decoration-2 underline-offset-4"
                        >
                            Log in
                        </Link>
                    </>
                }
            >
                <form onSubmit={submit} className="space-y-5">
                    <div>
                        <label htmlFor="name" className="block text-sm font-medium text-stone-700">
                            Name
                        </label>
                        <input
                            id="name"
                            type="text"
                            name="name"
                            autoComplete="name"
                            autoFocus
                            required
                            value={data.name}
                            onChange={(event) => setData('name', event.target.value)}
                            placeholder="Ada Lovelace"
                            className={inputClass}
                        />
                        {errors.name && <p className="mt-1.5 text-sm text-rose-600">{errors.name}</p>}
                    </div>

                    <div>
                        <label htmlFor="email" className="block text-sm font-medium text-stone-700">
                            Email address
                        </label>
                        <input
                            id="email"
                            type="email"
                            name="email"
                            autoComplete="email"
                            required
                            value={data.email}
                            onChange={(event) => setData('email', event.target.value)}
                            placeholder="you@example.com"
                            className={inputClass}
                        />
                        {errors.email && <p className="mt-1.5 text-sm text-rose-600">{errors.email}</p>}
                    </div>

                    <div className="grid gap-5 sm:grid-cols-2">
                        <div>
                            <label htmlFor="password" className="block text-sm font-medium text-stone-700">
                                Password
                            </label>
                            <input
                                id="password"
                                type="password"
                                name="password"
                                autoComplete="new-password"
                                required
                                value={data.password}
                                onChange={(event) => setData('password', event.target.value)}
                                placeholder="At least 8 characters"
                                className={inputClass}
                            />
                            {errors.password && <p className="mt-1.5 text-sm text-rose-600">{errors.password}</p>}
                        </div>

                        <div>
                            <label htmlFor="password_confirmation" className="block text-sm font-medium text-stone-700">
                                Confirm password
                            </label>
                            <input
                                id="password_confirmation"
                                type="password"
                                name="password_confirmation"
                                autoComplete="new-password"
                                required
                                value={data.password_confirmation}
                                onChange={(event) => setData('password_confirmation', event.target.value)}
                                placeholder="Repeat password"
                                className={inputClass}
                            />
                            {errors.password_confirmation && (
                                <p className="mt-1.5 text-sm text-rose-600">{errors.password_confirmation}</p>
                            )}
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={processing}
                        className="flex w-full items-center justify-center rounded-xl bg-stone-900 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-stone-800 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {processing ? 'Creating account…' : 'Create account'}
                    </button>
                </form>
            </AuthLayout>
        </>
    );
}
