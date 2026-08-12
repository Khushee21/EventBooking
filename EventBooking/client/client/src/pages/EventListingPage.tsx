import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';

import { useAppDispatch, useAppSelector } from '../store/hooks';
import { fetchEvents } from '../store/eventSlice';

import '../style.css';

type EventFilter = 'all' | 'available' | 'sold-out';

export default function EventListingPage() {
    const dispatch = useAppDispatch();
    const [activeFilter, setActiveFilter] =
        useState<EventFilter>('all');

    const { events, loading, error } = useAppSelector(
        (state) => state.events,
    );

    useEffect(() => {
        void dispatch(fetchEvents());
    }, [dispatch]);

    const filteredEvents = useMemo(() => {
        return events.filter((event) => {
            const seats = Array.isArray(event.seats) ? event.seats : [];
            const availableSeats = seats.filter(
                (seat) => !seat.booked,
            ).length;

            if (activeFilter === 'available') {
                return availableSeats > 0;
            }

            if (activeFilter === 'sold-out') {
                return seats.length > 0 && availableSeats === 0;
            }

            return true;
        });
    }, [activeFilter, events]);

    const availableEventCount = useMemo(() => {
        return events.filter((event) => {
            const seats = Array.isArray(event.seats) ? event.seats : [];

            return seats.some((seat) => !seat.booked);
        }).length;
    }, [events]);

    const soldOutEventCount = events.length - availableEventCount;

    if (loading) {
        return (
            <main className="event-listing-page">
                <section className="event-listing-container">
                    <div className="event-listing-skeleton-header">
                        <div className="listing-skeleton listing-skeleton-eyebrow" />
                        <div className="listing-skeleton listing-skeleton-heading" />
                        <div className="listing-skeleton listing-skeleton-subtitle" />
                    </div>

                    <div
                        aria-label="Loading events"
                        className="event-listing-grid"
                    >
                        {[1, 2, 3, 4, 5, 6].map((item) => (
                            <article className="event-card-skeleton" key={item}>
                                <div className="listing-skeleton skeleton-card-visual" />

                                <div className="skeleton-card-content">
                                    <div className="listing-skeleton skeleton-card-title" />
                                    <div className="listing-skeleton skeleton-card-line" />
                                    <div className="listing-skeleton skeleton-card-line-short" />
                                    <div className="listing-skeleton skeleton-card-button" />
                                </div>
                            </article>
                        ))}
                    </div>
                </section>
            </main>
        );
    }

    if (error) {
        return (
            <main className="event-listing-page">
                <section className="event-listing-state">
                    <span className="event-listing-state-icon error">
                        <svg aria-hidden="true" viewBox="0 0 24 24">
                            <circle cx="12" cy="12" r="9" />
                            <path d="M12 7v6M12 17h.01" />
                        </svg>
                    </span>

                    <p className="event-listing-state-eyebrow">
                        Something went wrong
                    </p>

                    <h1>We couldn’t load the events</h1>
                    <p>{error}</p>

                    <button
                        className="event-retry-button"
                        onClick={() => void dispatch(fetchEvents())}
                        type="button"
                    >
                        Try again
                    </button>
                </section>
            </main>
        );
    }

    if (events.length === 0) {
        return (
            <main className="event-listing-page">
                <section className="event-listing-state">
                    <span className="event-listing-state-icon">
                        <svg aria-hidden="true" viewBox="0 0 24 24">
                            <path d="M4 7a2 2 0 0 0 2-2h12a2 2 0 0 0 2 2v3a2.5 2.5 0 0 0 0 5v3a2 2 0 0 0-2 2H6a2 2 0 0 0-2-2v-3a2.5 2.5 0 0 0 0-5Z" />
                            <path d="M13 7v2M13 11v2M13 15v2" />
                        </svg>
                    </span>

                    <p className="event-listing-state-eyebrow">
                        No upcoming events
                    </p>

                    <h1>New experiences are coming soon</h1>
                    <p>
                        There are no events available right now. Please check back
                        later for upcoming events.
                    </p>
                </section>
            </main>
        );
    }

    return (
        <main className="event-listing-page">
            <div className="event-listing-glow event-listing-glow-left" />
            <div className="event-listing-glow event-listing-glow-right" />

            <section className="event-listing-container">
                <header className="event-listing-header">
                    <div>
                        <p className="event-listing-eyebrow">
                            Discover what’s happening
                        </p>

                        <h1>Upcoming events</h1>

                        <p className="event-listing-description">
                            Find your next memorable experience and reserve the
                            perfect seats before they’re gone.
                        </p>
                    </div>

                    <div className="event-count-card">
                        <span className="event-count-icon">
                            <svg aria-hidden="true" viewBox="0 0 24 24">
                                <path d="M4 7a2 2 0 0 0 2-2h12a2 2 0 0 0 2 2v3a2.5 2.5 0 0 0 0 5v3a2 2 0 0 0-2 2H6a2 2 0 0 0-2-2v-3a2.5 2.5 0 0 0 0-5Z" />
                                <path d="M13 7v2M13 11v2M13 15v2" />
                            </svg>
                        </span>

                        <div>
                            <strong>{events.length}</strong>
                            <span>
                                {events.length === 1
                                    ? 'Event available'
                                    : 'Events available'}
                            </span>
                        </div>
                    </div>
                </header>

                <div className="event-listing-toolbar">
                    <div
                        aria-label="Filter events"
                        className="event-filter-tabs"
                        role="group"
                    >
                        <button
                            className={activeFilter === 'all' ? 'active' : ''}
                            onClick={() => setActiveFilter('all')}
                            type="button"
                        >
                            All
                            <span>{events.length}</span>
                        </button>

                        <button
                            className={
                                activeFilter === 'available' ? 'active' : ''
                            }
                            onClick={() => setActiveFilter('available')}
                            type="button"
                        >
                            Available
                            <span>{availableEventCount}</span>
                        </button>

                        <button
                            className={
                                activeFilter === 'sold-out' ? 'active' : ''
                            }
                            onClick={() => setActiveFilter('sold-out')}
                            type="button"
                        >
                            Sold out
                            <span>{soldOutEventCount}</span>
                        </button>
                    </div>
                </div>

                {filteredEvents.length === 0 ? (
                    <section className="event-filter-empty">
                        <span>No events match this filter.</span>

                        <button
                            onClick={() => setActiveFilter('all')}
                            type="button"
                        >
                            Show all events
                        </button>
                    </section>
                ) : (
                    <div className="event-listing-grid">
                        {filteredEvents.map((event) => {
                            const seats = Array.isArray(event.seats)
                                ? event.seats
                                : [];

                            const availableSeats = seats.filter(
                                (seat) => !seat.booked,
                            ).length;

                            const totalSeats = seats.length;
                            const isSoldOut =
                                totalSeats > 0 && availableSeats === 0;

                            const eventDate = new Date(event.date);
                            const hasValidDate = !Number.isNaN(
                                eventDate.getTime(),
                            );

                            const formattedDay = hasValidDate
                                ? eventDate.toLocaleDateString('en-IN', {
                                    day: '2-digit',
                                })
                                : '--';

                            const formattedMonth = hasValidDate
                                ? eventDate
                                    .toLocaleDateString('en-IN', {
                                        month: 'short',
                                    })
                                    .toUpperCase()
                                : 'TBA';

                            const formattedDate = hasValidDate
                                ? eventDate.toLocaleDateString('en-IN', {
                                    weekday: 'short',
                                    day: 'numeric',
                                    month: 'short',
                                    year: 'numeric',
                                })
                                : 'Date to be announced';

                            const formattedTime = hasValidDate
                                ? eventDate.toLocaleTimeString('en-IN', {
                                    hour: '2-digit',
                                    minute: '2-digit',
                                })
                                : 'Time to be announced';

                            return (
                                <article
                                    className={`event-listing-card ${isSoldOut ? 'event-card-sold-out' : ''
                                        }`}
                                    key={event._id}
                                >
                                    <div className="event-card-visual">
                                        <div className="event-card-pattern" />

                                        <div className="event-date-tile">
                                            <strong>{formattedDay}</strong>
                                            <span>{formattedMonth}</span>
                                        </div>

                                        <div
                                            className={`event-availability-badge ${isSoldOut ? 'sold-out' : ''
                                                }`}
                                        >
                                            <span />
                                            {isSoldOut
                                                ? 'Sold out'
                                                : `${availableSeats} seats left`}
                                        </div>

                                        <span className="event-card-ticket-icon">
                                            <svg aria-hidden="true" viewBox="0 0 24 24">
                                                <path d="M4 7a2 2 0 0 0 2-2h12a2 2 0 0 0 2 2v3a2.5 2.5 0 0 0 0 5v3a2 2 0 0 0-2 2H6a2 2 0 0 0-2-2v-3a2.5 2.5 0 0 0 0-5Z" />
                                                <path d="M13 7v2M13 11v2M13 15v2" />
                                            </svg>
                                        </span>
                                    </div>

                                    <div className="event-card-body">
                                        <p className="event-card-eyebrow">
                                            Upcoming event
                                        </p>

                                        <h2>{event.name}</h2>

                                        <p className="event-card-description">
                                            {event.description ||
                                                'Discover an exciting event and reserve your seats today.'}
                                        </p>

                                        <div className="event-card-meta">
                                            <div>
                                                <span className="event-meta-icon">
                                                    <svg aria-hidden="true" viewBox="0 0 24 24">
                                                        <path d="M7 2v3M17 2v3M3 9h18M5 4h14a2 2 0 0 1 2 2v14H3V6a2 2 0 0 1 2-2Z" />
                                                    </svg>
                                                </span>

                                                <span>
                                                    <small>Date and time</small>
                                                    <strong>
                                                        {formattedDate} · {formattedTime}
                                                    </strong>
                                                </span>
                                            </div>

                                            <div>
                                                <span className="event-meta-icon">
                                                    <svg aria-hidden="true" viewBox="0 0 24 24">
                                                        <path d="M12 21s7-6.1 7-12a7 7 0 1 0-14 0c0 5.9 7 12 7 12Z" />
                                                        <circle cx="12" cy="9" r="2.5" />
                                                    </svg>
                                                </span>

                                                <span>
                                                    <small>Venue</small>
                                                    <strong>
                                                        {event.venue ||
                                                            'Venue to be announced'}
                                                    </strong>
                                                </span>
                                            </div>
                                        </div>

                                        <div className="event-card-footer">
                                            <div className="event-seat-summary">
                                                <strong>{availableSeats}</strong>
                                                <span>of {totalSeats} seats available</span>
                                            </div>

                                            <Link
                                                className="event-details-button"
                                                to={`/events/${event._id}`}
                                            >
                                                View details

                                                <svg aria-hidden="true" viewBox="0 0 24 24">
                                                    <path d="m9 18 6-6-6-6" />
                                                </svg>
                                            </Link>
                                        </div>
                                    </div>
                                </article>
                            );
                        })}
                    </div>
                )}
            </section>
        </main>
    );
}