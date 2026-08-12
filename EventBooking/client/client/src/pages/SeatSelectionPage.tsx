import { useEffect, useMemo, useState } from 'react';
import { useSelector } from 'react-redux';
import { useLocation, useNavigate, useParams } from 'react-router-dom';

import {
    createSeatSelectionBooking,
    getSeatSelectionEvent,
} from '../store/seatSelectionApi';
import type { RootState } from '../store';
import '../style.css';

type SeatStatus = 'available' | 'selected' | 'reserved' | 'sold';

interface Seat {
    id: string;
    row: string;
    number: number;
    price: number;
    category: string;
    status: SeatStatus;
}

interface EventInformation {
    title: string;
    venue: string;
    date: string;
    time: string;
    image?: string;
}

interface LocationState {
    event?: Partial<EventInformation>;
}

const formatCurrency = (amount: number) =>
    new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        maximumFractionDigits: 0,
    }).format(amount);

export const SeatSelectionPage = () => {
    const { id: eventId } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const location = useLocation();
    const accessToken = useSelector(
        (state: RootState) => state.auth.accessToken,
    );

    const routeState = location.state as LocationState | null;

    const [event, setEvent] = useState<EventInformation>({
        title: routeState?.event?.title || 'Arijit Singh Live in Concert',
        venue: routeState?.event?.venue || 'Indira Gandhi Arena, New Delhi',
        date: routeState?.event?.date || 'Saturday, 24 August 2026',
        time: routeState?.event?.time || '7:30 PM',
        image: routeState?.event?.image,
    });

    const [seats, setSeats] = useState<Seat[]>([]);
    const [isLoadingSeats, setIsLoadingSeats] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [isContinuing, setIsContinuing] = useState(false);

    useEffect(() => {
        if (!eventId) {
            setError('Event information is missing. Please reopen this event.');
            setIsLoadingSeats(false);
            return;
        }

        let isActive = true;

        const loadSeats = async () => {
            setIsLoadingSeats(true);
            setError(null);

            try {

                if (!accessToken) {
                    setError('Please log in before booking seats.');
                    return;
                }


                const eventDetails = await getSeatSelectionEvent(
                    eventId,
                    accessToken,
                );

                if (!isActive) return;

                const eventDate = new Date(eventDetails.date);

                setEvent((currentEvent) => ({
                    ...currentEvent,
                    title: eventDetails.name,
                    venue: eventDetails.venue,
                    date: eventDate.toLocaleDateString('en-IN', {
                        weekday: 'long',
                        day: 'numeric',
                        month: 'long',
                        year: 'numeric',
                    }),
                    time: eventDate.toLocaleTimeString('en-IN', {
                        hour: 'numeric',
                        minute: '2-digit',
                    }),
                }));

                setSeats(
                    eventDetails.seats.map((seat) => {
                        const normalizedId = seat.seatNumber.trim().toUpperCase();
                        const match = normalizedId.match(/^([A-Z]+)(\d+)$/);

                        return {
                            id: normalizedId,
                            row: match?.[1] ?? normalizedId,
                            number: match ? Number(match[2]) : 0,
                            price: seat.price,
                            category: seat.category,
                            status: seat.booked ? 'sold' : 'available',
                        };
                    }),
                );
            } catch (requestError: unknown) {
                if (isActive) {
                    setError(
                        requestError instanceof Error
                            ? requestError.message
                            : 'Could not load seats for this event.',
                    );
                }
            } finally {
                if (isActive) setIsLoadingSeats(false);
            }
        };

        void loadSeats();

        return () => {
            isActive = false;
        };
    }, [eventId]);

    const rows = useMemo(
        () => [...new Set(seats.map((seat) => seat.row))],
        [seats],
    );

    const priceTiers = useMemo(
        () =>
            [...new Map(
                seats.map((seat) => [
                    `${seat.category}-${seat.price}`,
                    { category: seat.category, price: seat.price },
                ]),
            ).values()],
        [seats],
    );

    const selectedSeats = useMemo(
        () => seats.filter((seat) => seat.status === 'selected'),
        [seats],
    );

    const subtotal = selectedSeats.reduce(
        (total, seat) => total + seat.price,
        0,
    );

    const bookingFee = selectedSeats.length > 0 ? selectedSeats.length * 49 : 0;
    const total = subtotal + bookingFee;

    const toggleSeat = (seatId: string) => {
        setError(null);

        const seat = seats.find((currentSeat) => currentSeat.id === seatId);

        if (!seat || seat.status === 'reserved' || seat.status === 'sold') {
            return;
        }

        if (seat.status !== 'selected' && selectedSeats.length >= 6) {
            setError('You can select a maximum of 6 seats per booking.');
            return;
        }

        setSeats((currentSeats) =>
            currentSeats.map((currentSeat) =>
                currentSeat.id === seatId
                    ? {
                        ...currentSeat,
                        status:
                            currentSeat.status === 'selected'
                                ? 'available'
                                : 'selected',
                    }
                    : currentSeat,
            ),
        );
    };

    const removeSeat = (seatId: string) => {
        setSeats((currentSeats) =>
            currentSeats.map((seat) =>
                seat.id === seatId
                    ? {
                        ...seat,
                        status: 'available',
                    }
                    : seat,
            ),
        );
    };

    const handleContinue = async () => {
        if (selectedSeats.length === 0) {
            setError('Select at least one available seat to continue.');
            return;
        }

        if (!eventId) {
            setError('Event information is missing. Please reopen this event.');
            return;
        }

        if (!accessToken) {
            setError('Please log in before booking seats.');
            return;
        }

        setError(null);
        setIsContinuing(true);

        try {
            const booking = await createSeatSelectionBooking(
                {
                    eventId,
                    seats: selectedSeats.map((seat) => seat.id),
                },
                accessToken,
            );

            navigate('/confirmation', {
                state: {
                    booking,
                    eventId,
                    event,
                    seats: selectedSeats,
                    subtotal,
                    bookingFee,
                    total,
                },
            });
        } catch (requestError: unknown) {
            setError(
                requestError instanceof Error
                    ? requestError.message
                    : 'Booking failed. Please try again.',
            );
        } finally {
            setIsContinuing(false);
        }
    };
    console.log("selected seats", selectedSeats);
    console.log("seats", seats);
    return (
        <section className="seat-selection-page">
            <button
                className="seat-back-button"
                onClick={() => navigate(-1)}
                type="button"
            >
                <svg aria-hidden="true" viewBox="0 0 24 24">
                    <path d="m15 18-6-6 6-6" />
                </svg>
                Back to event
            </button>

            <header className="seat-page-header">
                <div>
                    <p>Choose your seats</p>
                    <h1>{event.title}</h1>

                    <div className="seat-event-information">
                        <span>
                            <svg aria-hidden="true" viewBox="0 0 24 24">
                                <rect height="16" rx="2" width="18" x="3" y="5" />
                                <path d="M7 3v4M17 3v4M3 10h18" />
                            </svg>
                            {event.date}
                        </span>

                        <span>
                            <svg aria-hidden="true" viewBox="0 0 24 24">
                                <circle cx="12" cy="12" r="9" />
                                <path d="M12 7v5l3 2" />
                            </svg>
                            {event.time}
                        </span>

                        <span>
                            <svg aria-hidden="true" viewBox="0 0 24 24">
                                <path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z" />
                                <circle cx="12" cy="10" r="2.5" />
                            </svg>
                            {event.venue}
                        </span>
                    </div>
                </div>

                <div className="seat-selection-limit">
                    <strong>{selectedSeats.length}/6</strong>
                    <span>seats selected</span>
                </div>
            </header>

            <div className="seat-content-grid">
                <main className="seat-map-card">
                    <div className="seat-map-heading">
                        <div>
                            <p>Seating plan</p>
                            <h2>Select available seats</h2>
                        </div>

                        <span>Maximum 6 seats</span>
                    </div>

                    <div className="seat-legend" aria-label="Seat status legend">
                        <span>
                            <i className="seat-legend-available" />
                            Available
                        </span>

                        <span>
                            <i className="seat-legend-selected" />
                            Selected
                        </span>

                        <span>
                            <i className="seat-legend-unavailable" />
                            Unavailable
                        </span>
                    </div>

                    <div className="seat-map-scroll">
                        <div className="seat-stage">
                            <div className="seat-stage-surface">STAGE</div>
                            <p>All seats face this direction</p>
                        </div>

                        <div className="seat-map">
                            {isLoadingSeats && (
                                <p className="seat-loading">Loading available seats…</p>
                            )}

                            {!isLoadingSeats && rows.map((row) => {
                                const rowSeats = seats.filter(
                                    (seat) => seat.row === row,
                                );
                                console.log("rowseats", rowSeats)

                                return (
                                    <div className="seat-row" key={row}>
                                        <span className="seat-row-label">{row}</span>

                                        <div
                                            className="seat-row-seats"
                                            style={{
                                                gridTemplateColumns: `repeat(${rowSeats.length}, minmax(32px, 42px))`,
                                                justifyContent: 'center',
                                            }}
                                        >
                                            {rowSeats.map((seat) => (
                                                <button
                                                    aria-label={`Seat ${seat.id}, ${seat.status === 'sold' ||
                                                        seat.status === 'reserved'
                                                        ? 'unavailable'
                                                        : `${seat.status}, ${formatCurrency(
                                                            seat.price,
                                                        )}`
                                                        }`}
                                                    aria-pressed={seat.status === 'selected'}
                                                    className={`seat-button seat-button-${seat.status}`}
                                                    disabled={
                                                        seat.status === 'reserved' ||
                                                        seat.status === 'sold'
                                                    }
                                                    key={seat.id}
                                                    onClick={() => toggleSeat(seat.id)}
                                                    type="button"
                                                >
                                                    {seat.number}
                                                </button>
                                            ))}
                                        </div>

                                        <span className="seat-row-label">{row}</span>
                                    </div>
                                );
                            })}

                            {!isLoadingSeats && seats.length === 0 && !error && (
                                <p className="seat-loading">No seats are configured for this event.</p>
                            )}
                        </div>
                    </div>

                    <div className="seat-price-tiers">
                        {priceTiers.map((tier, index) => (
                            <span key={`${tier.category}-${tier.price}`}>
                                <i className={
                                    index === 0
                                        ? 'seat-tier-premium'
                                        : index === 1
                                            ? 'seat-tier-standard'
                                            : 'seat-tier-value'
                                } />
                                {tier.category}: {formatCurrency(tier.price)}
                            </span>
                        ))}
                    </div>
                </main>

                <aside className="seat-summary-card">
                    <div className="seat-summary-header">
                        <span>
                            <svg aria-hidden="true" viewBox="0 0 24 24">
                                <path d="M4 7a2 2 0 0 0 2-2h12a2 2 0 0 0 2 2v3a2.5 2.5 0 0 0 0 5v3a2 2 0 0 0-2 2H6a2 2 0 0 0-2-2v-3a2.5 2.5 0 0 0 0-5Z" />
                                <path d="M13 7v2M13 11v2M13 15v2" />
                            </svg>
                        </span>

                        <div>
                            <p>Your booking</p>
                            <h2>Order summary</h2>
                        </div>
                    </div>

                    {selectedSeats.length > 0 ? (
                        <div className="seat-selected-list">
                            {selectedSeats.map((seat) => (
                                <div className="seat-selected-item" key={seat.id}>
                                    <span>{seat.id}</span>

                                    <div>
                                        <strong>Seat {seat.id}</strong>
                                        <small>{formatCurrency(seat.price)}</small>
                                    </div>

                                    <button
                                        aria-label={`Remove seat ${seat.id}`}
                                        onClick={() => removeSeat(seat.id)}
                                        type="button"
                                    >
                                        <svg aria-hidden="true" viewBox="0 0 24 24">
                                            <path d="m6 6 12 12M18 6 6 18" />
                                        </svg>
                                    </button>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="seat-empty-selection">
                            <span>
                                <svg aria-hidden="true" viewBox="0 0 24 24">
                                    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                                    <path d="M5 11h14v9H5z" />
                                </svg>
                            </span>

                            <strong>No seats selected</strong>
                            <p>Choose one or more available seats from the seating plan.</p>
                        </div>
                    )}

                    <div className="seat-price-summary">
                        <div>
                            <span>Ticket subtotal</span>
                            <strong>{formatCurrency(subtotal)}</strong>
                        </div>

                        <div>
                            <span>Booking fee</span>
                            <strong>{formatCurrency(bookingFee)}</strong>
                        </div>

                        <div className="seat-total-row">
                            <span>Total amount</span>
                            <strong>{formatCurrency(total)}</strong>
                        </div>
                    </div>

                    {error && (
                        <div className="seat-error" role="alert">
                            <svg aria-hidden="true" viewBox="0 0 24 24">
                                <circle cx="12" cy="12" r="9" />
                                <path d="M12 8v5M12 16.5v.5" />
                            </svg>
                            {error}
                        </div>
                    )}

                    <button
                        className="seat-continue-button"
                        disabled={isContinuing || isLoadingSeats}
                        onClick={handleContinue}
                        type="button"
                    >
                        {isContinuing ? (
                            <>
                                <span className="seat-spinner" />
                                Processing
                            </>
                        ) : (
                            <>
                                Continue to booking
                                <svg aria-hidden="true" viewBox="0 0 24 24">
                                    <path d="m9 18 6-6-6-6" />
                                </svg>
                            </>
                        )}
                    </button>

                    <p className="seat-secure-note">
                        <svg aria-hidden="true" viewBox="0 0 24 24">
                            <rect height="11" rx="2" width="16" x="4" y="10" />
                            <path d="M8 10V7a4 4 0 0 1 8 0v3" />
                        </svg>
                        Your seats are held during checkout
                    </p>
                </aside>
            </div>
        </section>
    );
};