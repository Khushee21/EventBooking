import { useLocation, useNavigate, Navigate } from 'react-router-dom';

interface BookingEvent {
    name?: string;
    venue?: string;
    date?: string;
}

interface Booking {
    _id?: string;
    event?: BookingEvent;
    seats?: string[];
    total?: number;
    status?: string;
}

interface BookingLocationState {
    booking?: Booking;
}

const BookingConfirmationPage = () => {
    const location = useLocation();
    const navigate = useNavigate();

    const { booking } = (location.state as BookingLocationState | null) ?? {};

    if (!booking) {
        return <Navigate to="/events" replace />;
    }

    const seats = Array.isArray(booking.seats) ? booking.seats : [];
    const eventDate = booking.event?.date
        ? new Date(booking.event.date)
        : null;

    const formattedDate =
        eventDate && !Number.isNaN(eventDate.getTime())
            ? eventDate.toLocaleDateString('en-IN', {
                weekday: 'long',
                day: 'numeric',
                month: 'long',
                year: 'numeric',
            })
            : 'Date will be announced';

    const formattedTime =
        eventDate && !Number.isNaN(eventDate.getTime())
            ? eventDate.toLocaleTimeString('en-IN', {
                hour: '2-digit',
                minute: '2-digit',
            })
            : 'Time will be announced';

    const formattedTotal = new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        maximumFractionDigits: 0,
    }).format(booking.total ?? 0);

    return (
        <main className="confirmation-page">
            <div className="confirmation-background confirmation-background-one" />
            <div className="confirmation-background confirmation-background-two" />

            <section className="confirmation-container">
                <div className="success-icon" aria-hidden="true">
                    <svg viewBox="0 0 24 24">
                        <path
                            d="M5 12.5 9.2 17 19 7"
                            fill="none"
                            stroke="currentColor"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="2.5"
                        />
                    </svg>
                </div>

                <p className="confirmation-eyebrow">Payment successful</p>

                <h1>You're going!</h1>

                <p className="confirmation-message">
                    Your booking has been confirmed. We’ve reserved your seats
                    and your tickets are ready.
                </p>

                <article className="ticket-card">
                    <div className="ticket-header">
                        <div>
                            <p className="ticket-label">Event</p>
                            <h2>{booking.event?.name ?? 'Your event'}</h2>
                        </div>

                        <span className="confirmed-badge">
                            <span />
                            Confirmed
                        </span>
                    </div>

                    <div className="ticket-details">
                        <div className="ticket-detail">
                            <span className="detail-icon" aria-hidden="true">
                                <svg viewBox="0 0 24 24">
                                    <path d="M7 2v3M17 2v3M3 9h18M5 4h14a2 2 0 0 1 2 2v14H3V6a2 2 0 0 1 2-2Z" />
                                </svg>
                            </span>

                            <div>
                                <p>Date</p>
                                <strong>{formattedDate}</strong>
                            </div>
                        </div>

                        <div className="ticket-detail">
                            <span className="detail-icon" aria-hidden="true">
                                <svg viewBox="0 0 24 24">
                                    <circle cx="12" cy="12" r="9" />
                                    <path d="M12 7v5l3 2" />
                                </svg>
                            </span>

                            <div>
                                <p>Time</p>
                                <strong>{formattedTime}</strong>
                            </div>
                        </div>

                        <div className="ticket-detail">
                            <span className="detail-icon" aria-hidden="true">
                                <svg viewBox="0 0 24 24">
                                    <path d="M12 21s7-6.1 7-12a7 7 0 1 0-14 0c0 5.9 7 12 7 12Z" />
                                    <circle cx="12" cy="9" r="2.5" />
                                </svg>
                            </span>

                            <div>
                                <p>Venue</p>
                                <strong>
                                    {booking.event?.venue ?? 'Venue will be announced'}
                                </strong>
                            </div>
                        </div>

                        <div className="ticket-detail">
                            <span className="detail-icon" aria-hidden="true">
                                <svg viewBox="0 0 24 24">
                                    <path d="M6 19v-5a6 6 0 0 1 12 0v5M8 19h8M9 9a3 3 0 1 1 6 0" />
                                </svg>
                            </span>

                            <div>
                                <p>Seats</p>
                                <strong>
                                    {seats.length > 0 ? seats.join(', ') : 'Not assigned'}
                                </strong>
                            </div>
                        </div>
                    </div>

                    <div className="ticket-divider">
                        <span />
                        <div />
                        <span />
                    </div>

                    <div className="ticket-footer">
                        <div>
                            <p>Total paid</p>
                            <strong>{formattedTotal}</strong>
                        </div>

                        {booking._id && (
                            <div className="booking-reference">
                                <p>Booking ID</p>
                                <strong>#{booking._id.slice(-8).toUpperCase()}</strong>
                            </div>
                        )}
                    </div>
                </article>

                <div className="confirmation-actions">
                    <button
                        className="primary-action"
                        onClick={() => navigate('/history')}
                    >
                        View my bookings
                    </button>

                    <button
                        className="secondary-action"
                        onClick={() => navigate('/events')}
                    >
                        Explore more events
                    </button>
                </div>

                <p className="confirmation-note">
                    Keep this page for your reference. You can also access this
                    booking from your booking history.
                </p>
            </section>
        </main>
    );
};

export default BookingConfirmationPage;