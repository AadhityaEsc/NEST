import { Link, usePage } from '@inertiajs/react';
import { useState } from 'react';

function Icon({ name, className = 'h-5 w-5' }) {
    const paths = {
        home: 'M3 10l9-7 9 7v10a1 1 0 01-1 1h-5v-7H9v7H4a1 1 0 01-1-1z',
        dashboard: 'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
        map: 'M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3z M9 3v15 M15 6v15',
        search: 'M21 21l-5-5 M18 10a8 8 0 11-16 0 8 8 0 0116 0z',
        plus: 'M12 5v14 M5 12h14',
        listings: 'M8 6h13 M8 12h13 M8 18h13 M3 6h1 M3 12h1 M3 18h1',
        heart: 'M20.8 4.6a5.5 5.5 0 00-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 00-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 000-7.8z',
        user: 'M20 21v-2a7 7 0 00-7-7h-2a7 7 0 00-7 7v2 M12 9a4 4 0 100-8 4 4 0 000 8z',
        logout: 'M10 17l5-5-5-5 M15 12H3 M15 3h6v18h-6',
        menu: 'M4 6h16 M4 12h16 M4 18h16',
        close: 'M6 6l12 12 M18 6L6 18',
    };

    return (
        <svg
            className={className}
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
        >
            <path d={paths[name]} />
        </svg>
    );
}

export default function AuthenticatedLayout({ header, children }) {
    const user = usePage().props.auth?.user;

    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    const studentName = user?.name || 'Student';
    const studentEmail = user?.email || '';

    const initials = studentName
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((word) => word.charAt(0).toUpperCase())
        .join('') || 'S';

    const navigation = [
        {
            label: 'Dashboard',
            shortLabel: 'Home',
            routeName: 'dashboard',
            icon: 'dashboard',
        },
        {
            label: 'Explore Map',
            shortLabel: 'Map',
            routeName: 'map.index',
            icon: 'map',
        },
        {
            label: 'Browse Rooms',
            shortLabel: 'Browse',
            routeName: 'listings.index',
            icon: 'search',
        },
        {
            label: 'Create Listing',
            shortLabel: 'Post',
            routeName: 'listings.create',
            icon: 'plus',
        },
        {
            label: 'My Listings',
            shortLabel: 'Listings',
            routeName: 'listings.mine',
            icon: 'listings',
        },
        {
            label: 'Wishlist',
            shortLabel: 'Saved',
            routeName: 'wishlist.index',
            icon: 'heart',
        },
    ];

    const mobileNavigation = navigation.filter((item) =>
        [
            'dashboard',
            'map.index',
            'listings.create',
            'wishlist.index',
        ].includes(item.routeName)
    );

    const isActive = (name) => route().current(name);

    const navigationLink = (item) => (
        <Link
            key={item.routeName}
            href={route(item.routeName)}
            onClick={() => setMobileMenuOpen(false)}
            aria-current={isActive(item.routeName) ? 'page' : undefined}
            className={`flex min-h-11 items-center gap-3 rounded-xl
                px-3 py-3 text-sm font-medium transition
                focus-visible:outline-none focus-visible:ring-2
                focus-visible:ring-emerald-500 ${isActive(item.routeName)
                    ? 'bg-emerald-100 text-emerald-900 dark:bg-emerald-900 dark:text-emerald-100'
                    : 'text-gray-600 hover:bg-gray-100 hover:text-emerald-800 dark:text-gray-300 dark:hover:bg-gray-800'
                }`}
        >
            <Icon name={item.icon} />
            <span>{item.label}</span>
        </Link>
    );

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900">

            {/* Global top navigation */}
            <nav className="relative z-50 border-b border-emerald-900 bg-emerald-950 text-white">
                <div className="flex h-16 items-center justify-between gap-3 px-4 sm:px-6">

                    {/* Branding */}
                    <div className="flex items-center gap-3">
                        <button
                            type="button"
                            onClick={() => setMobileMenuOpen((open) => !open)}
                            aria-label={
                                mobileMenuOpen
                                    ? 'Close navigation'
                                    : 'Open navigation'
                            }
                            aria-expanded={mobileMenuOpen}
                            aria-controls="mobile-menu"
                            className="rounded-lg p-2 hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-white lg:hidden"
                        >
                            <Icon
                                name={mobileMenuOpen ? 'close' : 'menu'}
                                className="h-6 w-6"
                            />
                        </button>

                        <Link
                            href={route('dashboard')}
                            onClick={() => setMobileMenuOpen(false)}
                            className="flex items-center gap-3"
                        >
                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10">
                                <Icon name="home" className="h-6 w-6" />
                            </div>

                            <div>
                                <div className="text-2xl font-bold tracking-wider">
                                    NEST.
                                </div>

                                <div className="hidden text-xs text-emerald-200 sm:block">
                                    Student accommodation
                                </div>
                            </div>
                        </Link>
                    </div>

                    <div className="hidden text-xs font-medium uppercase tracking-widest text-emerald-200 md:block">
                        Your student community
                    </div>

                    {/* Student account */}
                    <Link
                        href={route('profile.edit')}
                        className="flex min-w-0 items-center gap-3 rounded-xl p-1.5 transition hover:bg-white/10"
                        aria-label="Open your profile"
                    >
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-sm font-bold text-emerald-900">
                            {initials}
                        </div>

                        <div className="hidden min-w-0 text-left sm:block">
                            <p className="max-w-40 truncate text-sm font-semibold">
                                {studentName}
                            </p>

                            <p className="text-xs text-emerald-200">
                                Student account
                            </p>
                        </div>
                    </Link>
                </div>
            </nav>

            {/* Mobile expandable navigation */}
            {mobileMenuOpen && (
                <nav
                    id="mobile-menu"
                    aria-label="Mobile menu"
                    className="relative z-40 border-b border-gray-200 bg-white p-4 shadow-sm dark:border-gray-700 dark:bg-gray-900 lg:hidden"
                >
                    <div className="mb-4 rounded-xl bg-emerald-50 p-4 dark:bg-emerald-950">
                        <p className="font-semibold text-emerald-900 dark:text-emerald-100">
                            {studentName}
                        </p>

                        <p className="mt-1 break-all text-xs text-emerald-700 dark:text-emerald-300">
                            {studentEmail}
                        </p>
                    </div>

                    <div className="space-y-1">
                        {navigation.map(navigationLink)}
                    </div>

                    <div className="mt-4 space-y-1 border-t border-gray-200 pt-4 dark:border-gray-700">
                        <Link
                            href={route('profile.edit')}
                            onClick={() => setMobileMenuOpen(false)}
                            className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800"
                        >
                            <Icon name="user" />
                            My Profile
                        </Link>

                        <Link
                            href={route('logout')}
                            method="post"
                            as="button"
                            className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-gray-800"
                        >
                            <Icon name="logout" />
                            Log Out
                        </Link>
                    </div>
                </nav>
            )}

            <div className="flex min-h-[calc(100vh-4rem)]">

                {/* Desktop sidebar */}
                <aside className="hidden w-60 shrink-0 flex-col border-r border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-950 lg:flex">

                    <p className="mb-3 mt-3 px-3 text-xs font-semibold uppercase tracking-widest text-gray-400">
                        Workspace
                    </p>

                    <nav
                        aria-label="Main navigation"
                        className="space-y-1"
                    >
                        {navigation.map(navigationLink)}
                    </nav>

                    <div className="my-6 border-t border-gray-200 dark:border-gray-800" />

                    <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-widest text-gray-400">
                        Account
                    </p>

                    <div className="space-y-1">
                        <Link
                            href={route('profile.edit')}
                            aria-current={
                                isActive('profile.edit') ? 'page' : undefined
                            }
                            className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition ${isActive('profile.edit')
                                    ? 'bg-emerald-100 text-emerald-900 dark:bg-emerald-900 dark:text-emerald-100'
                                    : 'text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800'
                                }`}
                        >
                            <Icon name="user" />
                            My Profile
                        </Link>

                        <Link
                            href={route('logout')}
                            method="post"
                            as="button"
                            className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-red-600 transition hover:bg-red-50 dark:text-red-400 dark:hover:bg-gray-800"
                        >
                            <Icon name="logout" />
                            Log Out
                        </Link>
                    </div>

                    {/* Sidebar information */}
                    <div className="mt-10 rounded-2xl border border-emerald-100 bg-emerald-50 p-4 dark:border-emerald-900 dark:bg-emerald-950">
                        <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-800 text-white">
                            <Icon name="home" />
                        </div>

                        <p className="text-sm font-semibold text-emerald-900 dark:text-emerald-100">
                            Find your people.
                        </p>

                        <p className="mt-2 text-xs leading-relaxed text-emerald-700 dark:text-emerald-300">
                            Connect with other students and discover
                            accommodation that suits your university life.
                        </p>

                        <Link
                            href={route('map.index')}
                            className="mt-4 block text-xs font-semibold text-emerald-800 hover:underline dark:text-emerald-200"
                        >
                            Explore accommodation →
                        </Link>
                    </div>

                    <div className="mt-auto pt-8">
                        <p className="px-3 text-xs text-gray-400">
                            © {new Date().getFullYear()} NEST
                        </p>
                    </div>
                </aside>

                {/* Existing page content */}
                <div className="relative isolate min-w-0 flex-1 pb-24 lg:pb-0">

                    {/* Preserve existing page headers */}
                    {header && (
                        <header className="border-b border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-800">
                            <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6 lg:px-8">
                                {header}
                            </div>
                        </header>
                    )}

                    {/* Preserve existing functionality */}
                    <div>
                        {children}
                    </div>
                </div>
            </div>

            {/* Mobile bottom navigation */}
            <nav
                aria-label="Quick mobile navigation"
                className="fixed inset-x-0 bottom-0 z-50 border-t border-gray-200 bg-white shadow-lg dark:border-gray-700 dark:bg-gray-950 lg:hidden"
                style={{
                    paddingBottom: 'env(safe-area-inset-bottom, 0px)',
                }}
            >
                <div className="grid grid-cols-4">
                    {mobileNavigation.map((item) => (
                        <Link
                            key={item.routeName}
                            href={route(item.routeName)}
                            onClick={() => setMobileMenuOpen(false)}
                            aria-current={
                                isActive(item.routeName) ? 'page' : undefined
                            }
                            className={`flex min-h-16 flex-col items-center justify-center gap-1 px-2 py-3 text-xs font-medium transition ${isActive(item.routeName)
                                    ? 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                                    : 'text-gray-500 hover:bg-gray-50 dark:text-gray-400 dark:hover:bg-gray-800'
                                }`}
                        >
                            {item.routeName === 'listings.create' ? (
                                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-800 text-white">
                                    <Icon
                                        name={item.icon}
                                        className="h-5 w-5"
                                    />
                                </div>
                            ) : (
                                <Icon
                                    name={item.icon}
                                    className="h-6 w-6"
                                />
                            )}

                            <span>{item.shortLabel}</span>
                        </Link>
                    ))}
                </div>
            </nav>
        </div>
    );
}
