import { Head, Link, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import AuthLayout from '../../components/AuthLayout';

const inputClass =
    'mt-1.5 block w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-stone-900 shadow-sm outline-none transition placeholder:text-stone-400 focus:border-stone-900 focus:ring-2 focus:ring-stone-900/10';

export default function Login() {
    const { data, setData, post, processing, errors, reset } = useForm({
        email: '',
        password: '',
        remember: false,
    });

    function submit(event: FormEvent) {
        event.preventDefault();
        post('/login', {
            onFinish: () => reset('password'),
        });
    }

    return (
        <>
            <Head title="Log in" />
            <AuthLayout
                title="Welcome back"
                subtitle="Log in to open your documents and continue where you left off."
                footer={
                    <>
                        New to Atlas?{' '}
                        <Link
                            href="/register"
                            className="font-semibold text-stone-900 underline decoration-amber-400 decoration-2 underline-offset-4"
                        >
                            Create an account
                        </Link>
                    </>
                }
            >
                <form onSubmit={submit} className="space-y-5">
                    <div>
                        <label htmlFor="email" className="block text-sm font-medium text-stone-700">
                            Email address
                        </label>
                        <input
                            id="email"
                            type="email"
                            name="email"
                            autoComplete="email"
                            autoFocus
                            required
                            value={data.email}
                            onChange={(event) => setData('email', event.target.value)}
                            placeholder="you@example.com"
                            className={inputClass}
                        />
                        {errors.email && <p className="mt-1.5 text-sm text-rose-600">{errors.email}</p>}
                    </div>

                    <div>
                        <label htmlFor="password" className="block text-sm font-medium text-stone-700">
                            Password
                        </label>
                        <input
                            id="password"
                            type="password"
                            name="password"
                            autoComplete="current-password"
                            required
                            value={data.password}
                            onChange={(event) => setData('password', event.target.value)}
                            placeholder="Enter your password"
                            className={inputClass}
                        />
                        {errors.password && <p className="mt-1.5 text-sm text-rose-600">{errors.password}</p>}
                    </div>

                    <label className="flex items-center gap-2.5 text-sm text-stone-600">
                        <input
                            type="checkbox"
                            name="remember"
                            checked={data.remember}
                            onChange={(event) => setData('remember', event.target.checked)}
                            className="h-4 w-4 rounded border-stone-300 text-stone-900 accent-stone-900"
                        />
                        Keep me signed in on this device
                    </label>

                    <button
                        type="submit"
                        disabled={processing}
                        className="flex w-full items-center justify-center rounded-xl bg-stone-900 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-stone-800 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {processing ? 'Signing in…' : 'Log in'}
                    </button>
                </form>
            </AuthLayout>
        </>
    );
}
