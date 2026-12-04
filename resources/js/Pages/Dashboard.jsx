import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';

export default function Dashboard({
    studentName = 'Student',
    myListingsCount = 0,
    activeListingsCount = 0,
    savedListingsCount = 0,
}) {
    const stats = [
        {
            title: 'My Listings',
            value: myListingsCount,
            description: 'Total listings created',
            href: route('listings.mine'),
        },
        {
            title: 'Active Listings',
            value: activeListingsCount,
            description: 'Currently discoverable',
            href: route('listings.mine'),
        },
        {
            title: 'Saved Rooms',
            value: savedListingsCount,
            description: 'In your wishlist',
            href: route('wishlist.index'),
        },
    ];

    const actions = [
        {
            number: '01',
            title: 'Find Accommodation',
            description:
                'Explore available rooms using the interactive map.',
            href: route('map.index'),
        },
        {
            number: '02',
            title: 'Browse Student Listings',
            description:
                'Discover available rooms and roommate opportunities.',
            href: route('listings.index'),
        },
        {
            number: '03',
            title: 'Manage My Listings',
            description:
                'View, withdraw or republish your accommodation listings.',
            href: route('listings.mine'),
        },
        {
            number: '04',
            title: 'Your Wishlist',
            description:
                'Keep track of accommodation you are interested in.',
            href: route('wishlist.index'),
        },
    ];

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between">
                    <h2 className="text-xl font-semibold text-gray-800 dark:text-gray-100">
                        Dashboard
                    </h2>

                    <span className="hidden text-sm text-gray-500 sm:block">
                        Your student space
                    </span>
                </div>
            }
        >
            <Head title="Dashboard | NEST" />

            <main className="min-h-screen bg-gray-50 dark:bg-gray-900">
                <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">

                    {/* Welcome section */}
                    <section className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                            <p className="text-xs font-semibold uppercase tracking-widest text-emerald-600">
                                Your student space
                            </p>

                            <h1 className="mt-2 text-3xl font-bold tracking-tight text-gray-900 dark:text-white sm:text-4xl">
                                Welcome back, {studentName.split(' ')[0]}!                   </h1>

                            <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                                Find your room. Find your people.
                            </p>
                        </div>

                        <Link
                            href={route('listings.create')}
                            className="inline-flex items-center justify-center rounded-xl bg-emerald-800 px-6 py-3 text-sm font-semibold text-white transition hover:bg-emerald-900"
                        >
                            + Create Listing
                        </Link>
                    </section>

                    {/* Main hero section */}
                    <section className="relative mb-8 overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-950 via-emerald-900 to-emerald-700 p-7 text-white shadow-lg sm:p-12">

                        <div
                            aria-hidden="true"
                            className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full border border-white/10"
                        />

                        <div
                            aria-hidden="true"
                            className="pointer-events-none absolute -bottom-28 right-20 h-80 w-80 rounded-full border border-white/10"
                        />

                        <div className="relative max-w-2xl">
                            <p className="mb-4 text-xs font-semibold uppercase tracking-widest text-emerald-200">
                                Student-to-student accommodation
                            </p>

                            <h2 className="text-3xl font-bold leading-tight sm:text-5xl">
                                Your next home starts here.
                            </h2>

                            <p className="mt-4 max-w-lg text-sm leading-relaxed text-emerald-100 sm:text-base">
                                Discover available rooms, find potential
                                roommates and connect with university
                                students through NEST.
                            </p>

                            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                                <Link
                                    href={route('map.index')}
                                    className="rounded-xl bg-white px-6 py-3 text-center text-sm font-semibold text-emerald-900 transition hover:bg-emerald-50"
                                >
                                    Explore the Map
                                </Link>

                                <Link
                                    href={route('listings.index')}
                                    className="rounded-xl border border-white/30 px-6 py-3 text-center text-sm font-semibold text-white transition hover:bg-white/10"
                                >
                                    Browse Listings
                                </Link>
                            </div>
                        </div>
                    </section>

                    {/* Live database statistics */}
                    <section
                        aria-label="Your listing statistics"
                        className="mb-10 grid grid-cols-1 gap-4 sm:grid-cols-3"
                    >
                        {stats.map((stat) => (
                            <Link
                                key={stat.title}
                                href={stat.href}
                                className="group rounded-2xl border border-gray-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:border-emerald-400 hover:shadow-md dark:border-gray-700 dark:bg-gray-800"
                            >
                                <div className="flex items-center justify-between">
                                    <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
                                        {stat.title}
                                    </p>

                                    <span
                                        aria-hidden="true"
                                        className="text-emerald-600"
                                    >
                                        ↗
                                    </span>
                                </div>

                                <p className="mt-3 text-4xl font-bold text-gray-900 dark:text-white">
                                    {stat.value}
                                </p>

                                <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
                                    {stat.description}
                                </p>
                            </Link>
                        ))}
                    </section>

                    {/* Quick actions */}
                    <section className="mb-10">
                        <div className="mb-5">
                            <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                                Quick Actions
                            </h2>

                            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                                Everything you need in one place.
                            </p>
                        </div>

                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                            {actions.map((action) => (
                                <Link
                                    key={action.number}
                                    href={action.href}
                                    className="group rounded-2xl border border-gray-200 bg-white p-5 shadow-sm transition hover:border-emerald-500 hover:shadow-md dark:border-gray-700 dark:bg-gray-800"
                                >
                                    <div className="mb-5 flex items-center justify-between">
                                        <span className="rounded-lg bg-emerald-50 px-3 py-2 text-sm font-bold text-emerald-700 dark:bg-emerald-900 dark:text-emerald-200">
                                            {action.number}
                                        </span>

                                        <span
                                            aria-hidden="true"
                                            className="text-gray-400 group-hover:text-emerald-600"
                                        >
                                            ↗
                                        </span>
                                    </div>

                                    <h3 className="font-semibold text-gray-900 dark:text-white">
                                        {action.title}
                                    </h3>

                                    <p className="mt-2 text-sm leading-relaxed text-gray-500 dark:text-gray-400">
                                        {action.description}
                                    </p>
                                </Link>
                            ))}
                        </div>
                    </section>

                    {/* Student safety information */}
                    <section className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6 dark:border-emerald-800 dark:bg-emerald-950">
                        <h2 className="font-semibold text-emerald-900 dark:text-emerald-200">
                            Connect responsibly
                        </h2>

                        <p className="mt-2 text-sm leading-relaxed text-emerald-800 dark:text-emerald-300">
                            NEST helps students connect with each other.
                            Always inspect accommodation before making
                            payments, protect your personal information
                            and confirm the details of a listing directly
                            with its owner.
                        </p>
                    </section>

                    {/* Footer */}
                    <footer className="mt-10 border-t border-gray-200 py-6 text-center dark:border-gray-700">
                        <p className="text-sm font-semibold text-emerald-800 dark:text-emerald-300">
                            NEST.
                        </p>

                        <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                            Student accommodation made simpler.
                        </p>

                        <p className="mt-2 text-xs text-gray-400">
                            © {new Date().getFullYear()} NEST
                        </p>
                    </footer>

                </div>
            </main>
        </AuthenticatedLayout>
    );
}
