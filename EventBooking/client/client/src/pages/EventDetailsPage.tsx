import { useEffect, useMemo } from 'react';
import {
    Link,
    Navigate,
    useNavigate,
    useParams,
} from 'react-router-dom';

import { useAppDispatch, useAppSelector } from '../store/hooks';
import {
    clearCurrentEvent,
    fetchEventById,
} from '../store/eventSlice';

import '../style.css';

const EventDetailsPage = () => {
    const { id } = useParams<{ id: string }>();
    const dispatch = useAppDispatch();
    const navigate = useNavigate();

    const { currentEvent, loading } = useAppSelector(
        (state) => state.events,
    );
    const { user } = useAppSelector((state) => state.auth);

    useEffect(() => {
        if (id) {
            void dispatch(fetchEventById(id));
        }

        return () => {
            dispatch(clearCurrentEvent());
        };
    }, [dispatch, id]);

    const eventDate = useMemo(() => {
        if (!currentEvent?.date) {
            return null;
        }

        const date = new Date(currentEvent.date);

        return Number.isNaN(date.getTime()) ? null : date;
    }, [currentEvent?.date]);

    if (!id) {
        return <Navigate replace to="/events" />;
    }

    if (loading) {
        return (
            <main className="event-details-page">
                <section
                    aria-label="Loading event details"
                    className="event-details-container"
                >
                    <div className="event-details-skeleton">
                        <div className="skeleton-back" />

                        <div className="skeleton-hero">
                            <div className="skeleton-line skeleton-eyebrow" />
                            <div className="skeleton-line skeleton-title" />
                            <div className="skeleton-line skeleton-description" />
                            <div className="skeleton-line skeleton-description-short" />
                        </div>

                        <div className="skeleton-info-grid">
                            {[1, 2, 3].map((item) => (
                                <div className="skeleton-info-card" key={item}>
                                    <div className="skeleton-icon" />
                                    <div>
                                        <div className="skeleton-line skeleton-label" />
                                        <div className="skeleton-line skeleton-value" />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>
            </main>
        );
    }

    if (!currentEvent) {
        return (
            <main className="event-details-page">
                <section className="event-state-card">
                    <span className="event-state-icon" aria-hidden="true">
                        <svg viewBox="0 0 24 24">
                            <circle cx="12" cy="12" r="9" />
                            <path d="M12 8v5M12 17h.01" />
                        </svg>
                    </span>

                    <p className="event-state-eyebrow">Event unavailable</p>
                    <h1>We couldn’t find this event</h1>
                    <p>
                        It may have been removed, cancelled, or the event link may be
                        incorrect.
                    </p>

                    <Link className="event-state-action" to="/events">
                        Browse all events
                    </Link>
                </section>
            </main>
        );
    }

    const seats = Array.isArray(currentEvent.seats)
        ? currentEvent.seats
        : [];

    const availableSeats = seats.filter((seat) => !seat.booked).length;
    const totalSeats = seats.length;
    const bookedSeats = Math.max(totalSeats - availableSeats, 0);

    const availabilityPercentage =
        totalSeats > 0
            ? Math.min((availableSeats / totalSeats) * 100, 100)
            : 0;

    const isSoldOut = totalSeats > 0 && availableSeats === 0;

    const formattedDate = eventDate
        ? eventDate.toLocaleDateString('en-IN', {
            weekday: 'long',
            day: 'numeric',
            month: 'long',
            year: 'numeric',
        })
        : 'Date will be announced';

    const formattedTime = eventDate
        ? eventDate.toLocaleTimeString('en-IN', {
            hour: '2-digit',
            minute: '2-digit',
        })
        : 'Time will be announced';

    const bookingPath = user
        ? `/events/${id}/select-seats`
        : `/login?redirect=${encodeURIComponent(
            `/events/${id}/select-seats`,
        )}`;

    return (
        <main className="event-details-page">
            <div className="event-details-glow event-details-glow-left" />
            <div className="event-details-glow event-details-glow-right" />

            <section className="event-details-container">
                <button
                    className="event-back-button"
                    onClick={() => navigate('/events')}
                    type="button"
                >
                    <svg aria-hidden="true" viewBox="0 0 24 24">
                        <path d="m15 18-6-6 6-6" />
                    </svg>
                    Back to events
                </button>

                <article className="event-details-card">
                    <header className="event-hero">
                        <div className="event-hero-pattern" />

                        <div className="event-hero-content">
                            <div className="event-hero-top">
                                <span className="event-type-badge">
                                    <svg aria-hidden="true" viewBox="0 0 24 24">
                                        <path d="M4 7a2 2 0 0 0 2-2h12a2 2 0 0 0 2 2v3a2.5 2.5 0 0 0 0 5v3a2 2 0 0 0-2 2H6a2 2 0 0 0-2-2v-3a2.5 2.5 0 0 0 0-5Z" />
                                        <path d="M13 7v2M13 11v2M13 15v2" />
                                    </svg>
                                    Live event
                                </span>

                                <span
                                    className={`availability-badge ${isSoldOut ? 'sold-out' : ''
                                        }`}
                                >
                                    <span />
                                    {isSoldOut
                                        ? 'Sold out'
                                        : `${availableSeats} seats available`}
                                </span>
                            </div>

                            <p className="event-hero-eyebrow">You’re invited</p>
                            <h1>{currentEvent.name}</h1>

                            <p className="event-hero-description">
                                {currentEvent.description ||
                                    'Join us for an unforgettable event experience.'}
                            </p>
                        </div>
                    </header>

                    <div className="event-details-content">
                        <section className="event-information">
                            <p className="section-eyebrow">Event information</p>
                            <h2>Everything you need to know</h2>

                            <div className="event-info-grid">
                                <div className="event-info-card">
                                    <span className="event-info-icon">
                                        <svg aria-hidden="true" viewBox="0 0 24 24">
                                            <path d="M7 2v3M17 2v3M3 9h18M5 4h14a2 2 0 0 1 2 2v14H3V6a2 2 0 0 1 2-2Z" />
                                        </svg>
                                    </span>

                                    <div>
                                        <span>Date</span>
                                        <strong>{formattedDate}</strong>
                                    </div>
                                </div>

                                <div className="event-info-card">
                                    <span className="event-info-icon">
                                        <svg aria-hidden="true" viewBox="0 0 24 24">
                                            <circle cx="12" cy="12" r="9" />
                                            <path d="M12 7v5l3 2" />
                                        </svg>
                                    </span>

                                    <div>
                                        <span>Time</span>
                                        <strong>{formattedTime}</strong>
                                    </div>
                                </div>

                                <div className="event-info-card event-info-card-wide">
                                    <span className="event-info-icon">
                                        <svg aria-hidden="true" viewBox="0 0 24 24">
                                            <path d="M12 21s7-6.1 7-12a7 7 0 1 0-14 0c0 5.9 7 12 7 12Z" />
                                            <circle cx="12" cy="9" r="2.5" />
                                        </svg>
                                    </span>

                                    <div>
                                        <span>Venue</span>
                                        <strong>
                                            {currentEvent.venue || 'Venue will be announced'}
                                        </strong>
                                    </div>
                                </div>
                            </div>
                        </section>

                        <aside className="booking-panel">
                            <div className="booking-panel-heading">
                                <span className="booking-panel-icon">
                                    <svg aria-hidden="true" viewBox="0 0 24 24">
                                        <path d="M6 19v-5a6 6 0 0 1 12 0v5M8 19h8M9 9a3 3 0 1 1 6 0" />
                                    </svg>
                                </span>

                                <div>
                                    <p>Seat availability</p>
                                    <h2>
                                        {isSoldOut ? 'No seats left' : 'Reserve your place'}
                                    </h2>
                                </div>
                            </div>

                            <div className="seat-count">
                                <div>
                                    <strong>{availableSeats}</strong>
                                    <span>Available</span>
                                </div>

                                <span className="seat-count-divider" />

                                <div>
                                    <strong>{bookedSeats}</strong>
                                    <span>Booked</span>
                                </div>

                                <span className="seat-count-divider" />

                                <div>
                                    <strong>{totalSeats}</strong>
                                    <span>Total</span>
                                </div>
                            </div>

                            <div className="availability-progress">
                                <div className="progress-label">
                                    <span>Seats remaining</span>
                                    <strong>
                                        {totalSeats > 0
                                            ? `${Math.round(availabilityPercentage)}%`
                                            : 'N/A'}
                                    </strong>
                                </div>

                                <div
                                    aria-label={`${availableSeats} of ${totalSeats} seats available`}
                                    aria-valuemax={totalSeats || 1}
                                    aria-valuemin={0}
                                    aria-valuenow={availableSeats}
                                    className="progress-track"
                                    role="progressbar"
                                >
                                    <span
                                        style={{
                                            width: `${availabilityPercentage}%`,
                                        }}
                                    />
                                </div>
                            </div>

                            {isSoldOut ? (
                                <button
                                    className="select-seats-button disabled"
                                    disabled
                                    type="button"
                                >
                                    Event sold out
                                </button>
                            ) : (
                                <Link className="select-seats-button" to={bookingPath}>
                                    <span>
                                        {user ? 'Select your seats' : 'Login to book'}
                                    </span>

                                    <svg aria-hidden="true" viewBox="0 0 24 24">
                                        <path d="m9 18 6-6-6-6" />
                                    </svg>
                                </Link>
                            )}

                            {!user && !isSoldOut && (
                                <p className="booking-login-note">
                                    Already have an account? You’ll return here after
                                    signing in.
                                </p>
                            )}

                            <div className="booking-security-note">
                                <svg aria-hidden="true" viewBox="0 0 24 24">
                                    <rect x="5" y="10" width="14" height="10" rx="2" />
                                    <path d="M8 10V7a4 4 0 0 1 8 0v3" />
                                </svg>

                                <span>Secure booking with instant confirmation</span>
                            </div>
                        </aside>
                    </div>
                </article>
            </section>
        </main>
    );
};

export default EventDetailsPage;