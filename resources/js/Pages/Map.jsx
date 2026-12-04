import { useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';

const STORAGE_KEY = 'nest-map-preferences';

const DEFAULT_FILTERS = {
    maxRent: '',
    listingType: 'all',
};

// Restore saved preferences safely
function readPreferences() {
    try {
        const saved = JSON.parse(
            localStorage.getItem(STORAGE_KEY) || '{}'
        );

        const maxRent = saved?.maxRent;

        return {
            maxRent:
                typeof maxRent === 'string' &&
                    Number.isFinite(Number(maxRent)) &&
                    Number(maxRent) >= 0
                    ? maxRent
                    : '',

            listingType: [
                'all',
                'room_available',
                'roommate_wanted',
            ].includes(saved?.listingType)
                ? saved.listingType
                : 'all',
        };
    } catch {
        return { ...DEFAULT_FILTERS };
    }
}

export default function Map({ placeSearchEnabled = false }) {
    const container = useRef(null);
    const mapRef = useRef(null);
    const markersRef = useRef(null);
    const placeRequestRef = useRef(null);

    const [rooms, setRooms] = useState([]);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(true);

    const [place, setPlace] = useState('');
    const [placeError, setPlaceError] = useState('');
    const [searching, setSearching] = useState(false);

    const [locating, setLocating] = useState(false);
    const [locationMessage, setLocationMessage] = useState('');

    const [filters, setFilters] = useState(readPreferences);
    const [storageAvailable, setStorageAvailable] = useState(true);

    // MOBILE API: Save search preferences
    useEffect(() => {
        try {
            localStorage.setItem(
                STORAGE_KEY,
                JSON.stringify(filters)
            );

            setStorageAvailable(true);
        } catch {
            setStorageAvailable(false);
        }
    }, [filters]);

    // RIA: Filter listings instantly without a page reload
    const filteredRooms = useMemo(() => {
        return rooms.filter((room) => {
            const rent = Number(room.rent_amount);

            const matchesRent =
                filters.maxRent === '' ||
                rent <= Number(filters.maxRent);

            const matchesType =
                filters.listingType === 'all' ||
                room.type === filters.listingType;

            return matchesRent && matchesType;
        });
    }, [rooms, filters]);

    // Initialise Leaflet
    useEffect(() => {
        if (!container.current || mapRef.current) return;

        const map = L.map(container.current).setView(
            [52.5878, -2.1270],
            13
        );

        mapRef.current = map;

        L.tileLayer(
            'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
            {
                maxZoom: 19,
                attribution:
                    '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>',
            }
        ).addTo(map);

        const markers = L.layerGroup().addTo(map);

        markersRef.current = markers;

        let cancelled = false;
        let controller;

        // AJAX: Fetch listings in the visible map area
        async function loadRooms() {
            controller?.abort();

            const request = new AbortController();
            controller = request;

            setLoading(true);
            setError('');

            const bounds = map.getBounds();

            const query = new URLSearchParams({
                sw_lat: bounds.getSouthWest().lat.toFixed(7),
                sw_lng: bounds.getSouthWest().lng.toFixed(7),
                ne_lat: bounds.getNorthEast().lat.toFixed(7),
                ne_lng: bounds.getNorthEast().lng.toFixed(7),
            });

            try {
                const response = await fetch(
                    `/map/listings?${query}`,
                    {
                        credentials: 'same-origin',
                        headers: {
                            Accept: 'application/json',
                        },
                        signal: request.signal,
                    }
                );

                if (!response.ok) {
                    throw new Error(
                        `Unable to load listings (${response.status}).`
                    );
                }

                const data = await response.json();

                if (!Array.isArray(data)) {
                    throw new Error(
                        'Unexpected listing response.'
                    );
                }

                if (
                    cancelled ||
                    request.signal.aborted ||
                    controller !== request
                ) {
                    return;
                }

                setRooms(data);
                setError('');
            } catch (err) {
                if (
                    err.name !== 'AbortError' &&
                    !cancelled &&
                    controller === request
                ) {
                    setRooms([]);
                    setError(err.message);
                }
            } finally {
                if (!cancelled && controller === request) {
                    setLoading(false);
                }
            }
        }

        // Load new data when the map moves
        map.on('moveend', loadRooms);
        map.whenReady(loadRooms);

        // Keep the map correctly sized on mobile and desktop
        let resizeObserver;

        if (typeof ResizeObserver !== 'undefined') {
            resizeObserver = new ResizeObserver(() => {
                if (!cancelled) {
                    map.invalidateSize({
                        pan: false,
                        debounceMoveend: true,
                    });
                }
            });

            resizeObserver.observe(container.current);
        }

        return () => {
            cancelled = true;

            controller?.abort();
            placeRequestRef.current?.abort();

            placeRequestRef.current = null;

            resizeObserver?.disconnect();

            map.off('moveend', loadRooms);
            map.remove();

            mapRef.current = null;
            markersRef.current = null;
        };
    }, []);

    // RIA: Update markers whenever filters or listings change
    useEffect(() => {
        const markers = markersRef.current;

        if (!markers) return;

        markers.clearLayers();

        filteredRooms.forEach((room) => {
            if (
                room.latitude == null ||
                room.longitude == null
            ) {
                return;
            }

            const latitude = Number(room.latitude);
            const longitude = Number(room.longitude);

            if (
                !Number.isFinite(latitude) ||
                !Number.isFinite(longitude) ||
                Math.abs(latitude) > 90 ||
                Math.abs(longitude) > 180
            ) {
                return;
            }

            const roommateWanted =
                room.type === 'roommate_wanted';

            const marker = L.circleMarker(
                [latitude, longitude],
                {
                    radius: 10,
                    color: roommateWanted
                        ? '#1d4ed8'
                        : '#065f46',
                    fillColor: roommateWanted
                        ? '#3b82f6'
                        : '#10b981',
                    fillOpacity: 0.9,
                    weight: 2,
                }
            );

            // SECURITY: Avoid injecting student-entered HTML
            const popup = document.createElement('div');

            const title = document.createElement('strong');
            title.textContent = room.title;

            const amount = document.createElement('p');
            amount.textContent =
                `£${Number(room.rent_amount).toFixed(2)} / month`;

            const type = document.createElement('p');

            type.textContent = roommateWanted
                ? 'Roommate wanted'
                : 'Room available';

            const link = document.createElement('a');
            link.href = route('listings.index');
            link.textContent = 'Browse listings';

            popup.append(title, amount, type, link);

            marker.bindPopup(popup).addTo(markers);
        });
    }, [filteredRooms]);

    // THIRD-PARTY API: Mapbox Geocoding
    async function findPlace(event) {
        event.preventDefault();

        if (!place.trim() || searching || locating) return;

        placeRequestRef.current?.abort();

        const request = new AbortController();
        placeRequestRef.current = request;

        setSearching(true);
        setPlaceError('');
        setLocationMessage('');

        try {
            const response = await fetch(
                `/map/place-search?q=${encodeURIComponent(
                    place.trim()
                )}`,
                {
                    credentials: 'same-origin',
                    headers: {
                        Accept: 'application/json',
                    },
                    signal: request.signal,
                }
            );

            const result = await response.json();

            if (!response.ok) {
                throw new Error(
                    result.message || 'Place search failed.'
                );
            }

            const latitude = Number(result.latitude);
            const longitude = Number(result.longitude);

            if (
                result.latitude == null ||
                result.longitude == null ||
                !Number.isFinite(latitude) ||
                !Number.isFinite(longitude) ||
                Math.abs(latitude) > 90 ||
                Math.abs(longitude) > 180
            ) {
                throw new Error(
                    'No valid location was returned.'
                );
            }

            if (!request.signal.aborted) {
                mapRef.current?.setView(
                    [latitude, longitude],
                    14
                );
            }
        } catch (err) {
            if (
                err.name !== 'AbortError' &&
                placeRequestRef.current === request
            ) {
                setPlaceError(err.message);
            }
        } finally {
            if (placeRequestRef.current === request) {
                setSearching(false);
            }
        }
    }

    // MOBILE HARDWARE API: Geolocation
    function findMyLocation() {
        setLocationMessage('');
        setPlaceError('');

        if (locating || searching) return;

        if (!navigator.geolocation) {
            setLocationMessage(
                'Geolocation is not supported by your browser.'
            );

            return;
        }

        const map = mapRef.current;

        if (!map) return;

        setLocating(true);

        navigator.geolocation.getCurrentPosition(
            (position) => {
                if (mapRef.current !== map) return;

                map.setView(
                    [
                        position.coords.latitude,
                        position.coords.longitude,
                    ],
                    14
                );

                setLocationMessage(
                    'Map centred on your current location.'
                );

                setLocating(false);
            },
            (err) => {
                if (mapRef.current !== map) return;

                const messages = {
                    1: 'Location permission was denied. You can still search for a town or postcode.',
                    2: 'Your current location could not be determined.',
                    3: 'Location request timed out. Please try again.',
                };

                setLocationMessage(
                    messages[err.code] ||
                    'Unable to find your location.'
                );

                setLocating(false);
            },
            {
                enableHighAccuracy: false,
                timeout: 10000,
                maximumAge: 60000,
            }
        );
    }

    function resetFilters() {
        setFilters({ ...DEFAULT_FILTERS });
    }

    return (
        <AuthenticatedLayout
            header={
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                    Explore Accommodation
                </h2>
            }
        >
            <Head title="Explore Map" />

            <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
                <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">

                    {/* Page heading */}
                    <section className="mb-6">
                        <p className="text-xs font-semibold uppercase tracking-widest text-emerald-600">
                            Discover your next home
                        </p>

                        <h1 className="mt-2 text-3xl font-bold tracking-tight text-gray-900 dark:text-white sm:text-4xl">
                            Explore nearby rooms
                        </h1>

                        <p className="mt-2 text-sm leading-relaxed text-gray-500 dark:text-gray-400">
                            Find available rooms and potential
                            roommates that suit your location
                            and budget.
                        </p>
                    </section>

                    {/* Search and filters */}
                    <section className="mb-5 rounded-2xl border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-700 dark:bg-gray-800 sm:p-6">

                        {/* Mapbox location search */}
                        {placeSearchEnabled && (
                            <form
                                onSubmit={findPlace}
                                className="mb-5"
                            >
                                <label
                                    htmlFor="place-search"
                                    className="mb-2 block text-sm font-semibold text-gray-700 dark:text-gray-200"
                                >
                                    Search a location
                                </label>

                                <div className="flex flex-col gap-2 sm:flex-row">
                                    <input
                                        id="place-search"
                                        type="search"
                                        value={place}
                                        maxLength={120}
                                        onChange={(e) =>
                                            setPlace(e.target.value)
                                        }
                                        placeholder="Enter a town or postcode"
                                        className="min-w-0 flex-1 rounded-xl border-gray-300 px-4 py-3 text-sm focus:border-emerald-500 focus:ring-emerald-500 dark:border-gray-600 dark:bg-gray-900 dark:text-white"
                                    />

                                    <button
                                        type="submit"
                                        disabled={
                                            searching ||
                                            locating ||
                                            !place.trim()
                                        }
                                        className="rounded-xl bg-emerald-800 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-900 disabled:cursor-not-allowed disabled:opacity-50"
                                    >
                                        {searching
                                            ? 'Searching...'
                                            : 'Find location'}
                                    </button>
                                </div>

                                <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
                                    Location search powered by
                                    Mapbox Geocoding API.
                                </p>

                                {placeError && (
                                    <p
                                        role="alert"
                                        className="mt-2 text-sm text-red-600 dark:text-red-400"
                                    >
                                        {placeError}
                                    </p>
                                )}
                            </form>
                        )}

                        {/* Live filters */}
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <div>
                                <label
                                    htmlFor="max-rent"
                                    className="mb-2 block text-sm font-semibold text-gray-700 dark:text-gray-200"
                                >
                                    Maximum monthly rent (£)
                                </label>

                                <input
                                    id="max-rent"
                                    type="number"
                                    inputMode="decimal"
                                    min="0"
                                    step="any"
                                    value={filters.maxRent}
                                    onChange={(e) =>
                                        setFilters((previous) => ({
                                            ...previous,
                                            maxRent: e.target.value,
                                        }))
                                    }
                                    placeholder="Any price"
                                    className="w-full rounded-xl border-gray-300 px-4 py-3 text-sm focus:border-emerald-500 focus:ring-emerald-500 dark:border-gray-600 dark:bg-gray-900 dark:text-white"
                                />
                            </div>

                            <div>
                                <label
                                    htmlFor="listing-type"
                                    className="mb-2 block text-sm font-semibold text-gray-700 dark:text-gray-200"
                                >
                                    Listing type
                                </label>

                                <select
                                    id="listing-type"
                                    value={filters.listingType}
                                    onChange={(e) =>
                                        setFilters((previous) => ({
                                            ...previous,
                                            listingType:
                                                e.target.value,
                                        }))
                                    }
                                    className="w-full rounded-xl border-gray-300 px-4 py-3 text-sm focus:border-emerald-500 focus:ring-emerald-500 dark:border-gray-600 dark:bg-gray-900 dark:text-white"
                                >
                                    <option value="all">
                                        All listings
                                    </option>

                                    <option value="room_available">
                                        Room available
                                    </option>

                                    <option value="roommate_wanted">
                                        Roommate wanted
                                    </option>
                                </select>
                            </div>
                        </div>

                        {/* Local Storage feedback */}
                        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                            <p className="text-xs text-gray-500 dark:text-gray-400">
                                {storageAvailable
                                    ? '✓ Preferences automatically saved on this device.'
                                    : 'Browser storage is unavailable. Preferences will not be retained.'}
                            </p>

                            <button
                                type="button"
                                onClick={resetFilters}
                                className="rounded-lg px-3 py-2 text-sm font-semibold text-emerald-700 hover:bg-emerald-50 dark:text-emerald-300 dark:hover:bg-gray-700"
                            >
                                Reset filters
                            </button>
                        </div>
                    </section>

                    {/* Map controls */}
                    <section className="mb-3 flex flex-wrap items-center justify-between gap-3">
                        <div>
                            <p className="text-sm font-semibold text-gray-800 dark:text-white">
                                Interactive accommodation map
                            </p>

                            <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                                Move or zoom to discover new listings.
                            </p>
                        </div>

                        <button
                            type="button"
                            onClick={findMyLocation}
                            disabled={locating || searching}
                            className="rounded-xl border border-emerald-600 bg-white px-4 py-3 text-sm font-semibold text-emerald-800 transition hover:bg-emerald-50 disabled:opacity-50 dark:bg-gray-800 dark:text-emerald-300"
                        >
                            {locating
                                ? 'Finding your location...'
                                : '◎ Use my location'}
                        </button>
                    </section>

                    {locationMessage && (
                        <p
                            role="status"
                            className="mb-3 rounded-xl bg-gray-100 p-3 text-sm text-gray-700 dark:bg-gray-800 dark:text-gray-200"
                        >
                            {locationMessage}
                        </p>
                    )}

                    {/* Map container */}
                    <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm dark:border-gray-700 dark:bg-gray-800">

                        <div
                            ref={container}
                            className="relative z-0 h-[52vh] min-h-[280px] w-full sm:h-[60vh] lg:h-[65vh]"
                            aria-label="Interactive map of student accommodation"
                        />

                        {/* Map legend */}
                        <div className="flex flex-wrap items-center gap-5 border-t border-gray-200 p-4 dark:border-gray-700">
                            <div className="flex items-center gap-2">
                                <span className="h-3 w-3 rounded-full bg-emerald-500" />

                                <span className="text-xs text-gray-600 dark:text-gray-300">
                                    Room available
                                </span>
                            </div>

                            <div className="flex items-center gap-2">
                                <span className="h-3 w-3 rounded-full bg-blue-500" />

                                <span className="text-xs text-gray-600 dark:text-gray-300">
                                    Roommate wanted
                                </span>
                            </div>
                        </div>
                    </section>

                    {/* Loading and error feedback */}
                    {loading && (
                        <div
                            role="status"
                            className="mt-4 flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950 dark:text-emerald-200"
                        >
                            <span
                                aria-hidden="true"
                                className="h-5 w-5 animate-spin rounded-full border-2 border-emerald-200 border-t-emerald-700"
                            />

                            Updating accommodation listings...
                        </div>
                    )}

                    {error && (
                        <div
                            role="alert"
                            className="mt-4 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-300"
                        >
                            <p>{error}</p>

                            <button
                                type="button"
                                onClick={() =>
                                    mapRef.current?.fire('moveend')
                                }
                                className="mt-3 font-semibold underline"
                            >
                                Try again
                            </button>
                        </div>
                    )}

                    {/* Live result count */}
                    <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                        <div aria-live="polite">
                            <p className="text-lg font-bold text-gray-900 dark:text-white">
                                {loading
                                    ? 'Updating listings...'
                                    : `${filteredRooms.length} matching listing(s)`}
                            </p>

                            {!loading && (
                                <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                                    Showing {filteredRooms.length} of{' '}
                                    {rooms.length} listings in the
                                    visible map area.
                                </p>
                            )}
                        </div>

                        <Link
                            href={route('listings.index')}
                            className="rounded-xl bg-emerald-800 px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-900"
                        >
                            Browse all listings →
                        </Link>
                    </div>

                    {/* Empty result state */}
                    {!loading &&
                        !error &&
                        filteredRooms.length === 0 && (
                            <div className="mt-5 rounded-2xl border border-dashed border-gray-300 bg-white p-8 text-center dark:border-gray-700 dark:bg-gray-800">
                                <h3 className="font-semibold text-gray-900 dark:text-white">
                                    No matching accommodation
                                </h3>

                                <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                                    Try changing your filters,
                                    zooming out or searching
                                    another location.
                                </p>

                                <button
                                    type="button"
                                    onClick={resetFilters}
                                    className="mt-4 rounded-xl bg-emerald-50 px-4 py-2 text-sm font-semibold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200"
                                >
                                    Clear filters
                                </button>
                            </div>
                        )}

                    {/* Matching listings preview */}
                    {!loading && !error &&
                        filteredRooms.length > 0 && (
                            <section className="mt-8">
                                <h2 className="mb-4 text-xl font-bold text-gray-900 dark:text-white">
                                    Accommodation in this area
                                </h2>

                                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                                    {filteredRooms.slice(0, 9).map((room) => (
                                        <article
                                            key={room.id}
                                            className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-700 dark:bg-gray-800"
                                        >
                                            <span className={`inline-block rounded-full px-3 py-1 text-xs font-medium ${room.type === 'roommate_wanted'
                                                    ? 'bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-200'
                                                    : 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-200'
                                                }`}>
                                                {room.type === 'roommate_wanted'
                                                    ? 'Roommate wanted'
                                                    : 'Room available'}
                                            </span>

                                            <h3 className="mt-4 break-words font-semibold text-gray-900 dark:text-white">
                                                {room.title}
                                            </h3>

                                            <p className="mt-3 text-2xl font-bold text-emerald-800 dark:text-emerald-300">
                                                £{Number(
                                                    room.rent_amount
                                                ).toFixed(2)}

                                                <span className="text-xs font-normal text-gray-500 dark:text-gray-400">
                                                    {' '}/ month
                                                </span>
                                            </p>

                                            <button
                                                type="button"
                                                onClick={() => {
                                                    const lat = Number(room.latitude);
                                                    const lng = Number(room.longitude);

                                                    if (
                                                        room.latitude != null &&
                                                        room.longitude != null &&
                                                        Number.isFinite(lat) &&
                                                        Number.isFinite(lng) &&
                                                        Math.abs(lat) <= 90 &&
                                                        Math.abs(lng) <= 180
                                                    ) {
                                                        mapRef.current?.setView(
                                                            [lat, lng],
                                                            16
                                                        );

                                                        container.current?.scrollIntoView({
                                                            block: 'center',
                                                        });
                                                    }
                                                }}
                                                className="mt-4 w-full rounded-lg border border-emerald-200 px-4 py-2 text-sm font-semibold text-emerald-700 hover:bg-emerald-50 dark:border-emerald-800 dark:text-emerald-300 dark:hover:bg-gray-700"
                                            >
                                                Show on map
                                            </button>
                                        </article>
                                    ))}
                                </div>

                                {filteredRooms.length > 9 && (
                                    <p className="mt-4 text-sm text-gray-500 dark:text-gray-400">
                                        Showing the first 9 matching listings.
                                        All matching markers remain on the map.
                                    </p>
                                )}
                            </section>
                        )}
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
