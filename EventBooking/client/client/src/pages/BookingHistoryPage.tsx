import { useEffect, useMemo, useState } from 'react';

import { useAppDispatch, useAppSelector } from '../store/hooks';
import {
    cancelBooking,
    fetchBookings,
    type Booking,
} from '../store/bookingSlice';

import '../style.css';

type BookingFilter = 'all' | 'confirmed' | 'cancelled';

const normalizeStatus = (status?: string) =>
    status?.trim().toLowerCase() ?? 'unknown';

const BookingHistoryPage = () => {
    const dispatch = useAppDispatch();
    const { bookings = [], loading, error } = useAppSelector(
        (state) => state.bookings,
    );

    const [activeFilter, setActiveFilter] =
        useState<BookingFilter>('all');
    const [cancellingId, setCancellingId] = useState<string | null>(
        null,
    );

    useEffect(() => {
        void dispatch(fetchBookings());
    }, [dispatch]);

    const safeBookings = Array.isArray(bookings) ? bookings : [];

    const bookingCounts = useMemo(
        () => ({
            all: safeBookings.length,
            confirmed: safeBookings.filter(
                (booking) => normalizeStatus(booking.status) === 'confirmed',
            ).length,
            cancelled: safeBookings.filter(
                (booking) => normalizeStatus(booking.status) === 'cancelled',
            ).length,
        }),
        [safeBookings],
    );

    const filteredBookings = useMemo(() => {
        if (activeFilter === 'all') {
            return safeBookings;
        }

        return safeBookings.filter(
            (booking) => normalizeStatus(booking.status) === activeFilter,
        );
    }, [activeFilter, safeBookings]);

    const handleCancel = async (booking: Booking) => {
        const shouldCancel = window.confirm(
            `Cancel your booking for ${typeof booking.event === 'object' && booking.event !== null
                ? String(booking.event.name ?? 'this event')
                : 'this event'
            }?`,
        );

        if (!shouldCancel) {
            return;
        }

        setCancellingId(booking._id);

        try {
            await dispatch(cancelBooking(booking._id)).unwrap();
        } catch {
            // The rejected thunk message is displayed from Redux state.
        } finally {
            setCancellingId(null);
        }
    };

    return (
        <main className="history-page">
            <div className="history-glow history-glow-left" />
            <div className="history-glow history-glow-right" />

            <section className="history-container">
                <header className="history-header">
                    <div>
                        <p className="history-eyebrow">My tickets</p>
                        <h1>Booking history</h1>
                        <p className="history-subtitle">
                            View your event tickets and manage your upcoming bookings.
                        </p>
                    </div>

                    <button
                        className="refresh-button"
                        disabled={loading}
                        onClick={() => void dispatch(fetchBookings())}
                        type="button"
                    >
                        <svg aria-hidden="true" viewBox="0 0 24 24">
                            <path d="M20 7v5h-5M4 17v-5h5" />
                            <path d="M6.1 9A7 7 0 0 1 18.8 7M5.2 17A7 7 0 0 0 17.9 15" />
                        </svg>
                        {loading ? 'Refreshing...' : 'Refresh'}
                    </button>
                </header>

                <div className="history-summary">
                    <div className="summary-card summary-card-primary">
                        <span className="summary-icon">
                            <svg aria-hidden="true" viewBox="0 0 24 24">
                                <path d="M4 7a2 2 0 0 0 2-2h12a2 2 0 0 0 2 2v3a2.5 2.5 0 0 0 0 5v3a2 2 0 0 0-2 2H6a2 2 0 0 0-2-2v-3a2.5 2.5 0 0 0 0-5Z" />
                                <path d="M13 7v2M13 11v2M13 15v2" />
                            </svg>
                        </span>
                        <div>
                            <span>All bookings</span>
                            <strong>{bookingCounts.all}</strong>
                        </div>
                    </div>

                    <div className="summary-card">
                        <span className="summary-icon summary-icon-success">
                            <svg aria-hidden="true" viewBox="0 0 24 24">
                                <path d="m5 12 4 4L19 6" />
                            </svg>
                        </span>
                        <div>
                            <span>Confirmed</span>
                            <strong>{bookingCounts.confirmed}</strong>
                        </div>
                    </div>

                    <div className="summary-card">
                        <span className="summary-icon summary-icon-cancelled">
                            <svg aria-hidden="true" viewBox="0 0 24 24">
                                <path d="m7 7 10 10M17 7 7 17" />
                            </svg>
                        </span>
                        <div>
                            <span>Cancelled</span>
                            <strong>{bookingCounts.cancelled}</strong>
                        </div>
                    </div>
                </div>

                <div className="history-toolbar">
                    <div
                        aria-label="Filter booking history"
                        className="filter-tabs"
                        role="tablist"
                    >
                        {(
                            [
                                ['all', 'All'],
                                ['confirmed', 'Confirmed'],
                                ['cancelled', 'Cancelled'],
                            ] as const
                        ).map(([value, label]) => (
                            <button
                                aria-selected={activeFilter === value}
                                className={activeFilter === value ? 'active' : ''}
                                key={value}
                                onClick={() => setActiveFilter(value)}
                                role="tab"
                                type="button"
                            >
                                {label}
                                <span>{bookingCounts[value]}</span>
                            </button>
                        ))}
                    </div>
                </div>

                {error && (
                    <div className="history-alert" role="alert">
                        <span className="alert-icon">!</span>

                        <div>
                            <strong>We couldn’t load your bookings</strong>
                            <p>{error}</p>
                        </div>

                        <button
                            onClick={() => void dispatch(fetchBookings())}
                            type="button"
                        >
                            Try again
                        </button>
                    </div>
                )}

                {loading && safeBookings.length === 0 ? (
                    <div className="booking-grid" aria-label="Loading bookings">
                        {[1, 2, 3].map((item) => (
                            <div className="booking-skeleton" key={item}>
                                <div className="skeleton-line skeleton-title" />
                                <div className="skeleton-line" />
                                <div className="skeleton-line skeleton-short" />
                                <div className="skeleton-block" />
                            </div>
                        ))}
                    </div>
                ) : filteredBookings.length === 0 && !error ? (
                    <div className="history-empty">
                        <span className="empty-icon">
                            <svg aria-hidden="true" viewBox="0 0 24 24">
                                <path d="M4 7a2 2 0 0 0 2-2h12a2 2 0 0 0 2 2v3a2.5 2.5 0 0 0 0 5v3a2 2 0 0 0-2 2H6a2 2 0 0 0-2-2v-3a2.5 2.5 0 0 0 0-5Z" />
                                <path d="M13 7v2M13 11v2M13 15v2" />
                            </svg>
                        </span>

                        <h2>
                            {activeFilter === 'all'
                                ? 'No bookings yet'
                                : `No ${activeFilter} bookings`}
                        </h2>

                        <p>
                            {activeFilter === 'all'
                                ? 'Your event tickets will appear here after you make your first booking.'
                                : `You don’t currently have any ${activeFilter} bookings.`}
                        </p>

                        {activeFilter !== 'all' && (
                            <button
                                className="empty-action"
                                onClick={() => setActiveFilter('all')}
                                type="button"
                            >
                                View all bookings
                            </button>
                        )}
                    </div>
                ) : (
                    <div className="booking-grid">
                        {filteredBookings.map((booking) => (
                            <BookingCard
                                booking={booking}
                                cancelling={cancellingId === booking._id}
                                key={booking._id}
                                onCancel={() => void handleCancel(booking)}
                            />
                        ))}
                    </div>
                )}
            </section>
        </main>
    );
};

interface BookingCardProps {
    booking: Booking;
    cancelling: boolean;
    onCancel: () => void;
}

const BookingCard = ({
    booking,
    cancelling,
    onCancel,
}: BookingCardProps) => {
    const status = normalizeStatus(booking.status);
    const seats = Array.isArray(booking.seats) ? booking.seats : [];

    const event =
        typeof booking.event === 'object' && booking.event !== null
            ? booking.event
            : null;

    const eventDate = event?.date ? new Date(String(event.date)) : null;
    const hasValidDate =
        eventDate !== null && !Number.isNaN(eventDate.getTime());

    const formattedDate = hasValidDate
        ? eventDate.toLocaleDateString('en-IN', {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
        })
        : 'Date TBA';

    const formattedTime = hasValidDate
        ? eventDate.toLocaleTimeString('en-IN', {
            hour: '2-digit',
            minute: '2-digit',
        })
        : 'Time TBA';

    const total =
        typeof booking.totalAmount === 'number'
            ? booking.totalAmount
            : 0;

    const formattedTotal = new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        maximumFractionDigits: 0,
    }).format(total);

    return (
        <article className={`booking-ticket status-${status}`}>
            <div className="booking-ticket-accent" />

            <div className="booking-ticket-content">
                <div className="booking-card-header">
                    <div className="event-heading">
                        <p>Event ticket</p>
                        <h2>{String(event?.name ?? 'Event')}</h2>
                    </div>

                    <span className={`status-badge status-badge-${status}`}>
                        <span />
                        {status}
                    </span>
                </div>

                <div className="booking-meta">
                    <div className="booking-meta-item">
                        <svg aria-hidden="true" viewBox="0 0 24 24">
                            <path d="M7 2v3M17 2v3M3 9h18M5 4h14a2 2 0 0 1 2 2v14H3V6a2 2 0 0 1 2-2Z" />
                        </svg>
                        <div>
                            <span>Date & time</span>
                            <strong>
                                {formattedDate} · {formattedTime}
                            </strong>
                        </div>
                    </div>

                    <div className="booking-meta-item">
                        <svg aria-hidden="true" viewBox="0 0 24 24">
                            <path d="M12 21s7-6.1 7-12a7 7 0 1 0-14 0c0 5.9 7 12 7 12Z" />
                            <circle cx="12" cy="9" r="2.5" />
                        </svg>
                        <div>
                            <span>Venue</span>
                            <strong>{String(event?.venue ?? 'Venue TBA')}</strong>
                        </div>
                    </div>
                </div>

                <div className="ticket-perforation">
                    <span />
                    <div />
                    <span />
                </div>

                <div className="booking-bottom">
                    <div className="booking-facts">
                        <div>
                            <span>Seats</span>
                            <strong>
                                {seats.length > 0 ? seats.join(', ') : 'Not assigned'}
                            </strong>
                        </div>

                        <div>
                            <span>Total</span>
                            <strong>{formattedTotal}</strong>
                        </div>

                        <div>
                            <span>Booking ID</span>
                            <strong>#{booking._id.slice(-7).toUpperCase()}</strong>
                        </div>
                    </div>

                    {status === 'confirmed' && (
                        <button
                            className="cancel-booking-button"
                            disabled={cancelling}
                            onClick={onCancel}
                            type="button"
                        >
                            {cancelling ? (
                                <>
                                    <span className="button-spinner" />
                                    Cancelling...
                                </>
                            ) : (
                                'Cancel booking'
                            )}
                        </button>
                    )}
                </div>
            </div>
        </article>
    );
};

export default BookingHistoryPage;