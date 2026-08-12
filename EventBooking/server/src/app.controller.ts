// app.controller.ts
import type { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';

import {
    BookingModel,
    EventModel,
    IEventSeat,
    UserModel,
} from './app.models';
import type { AuthRequest } from './app.midleware';

interface RegisterBody {
    name: string;
    email: string;
    password: string;
}

interface LoginBody {
    email: string;
    password: string;
}

interface RefreshTokenBody {
    refreshToken: string;
}

interface BookEventBody {
    seats: string[];
}

const JWT_SECRET = process.env.JWT_SECRET || 'event_booking';
const REFRESH_TOKEN_SECRET =
    process.env.REFRESH_TOKEN_SECRET || 'event_booking_refresh';

const createAccessToken = (userId: string, email: string): string => {
    return jwt.sign(
        { userId, email },
        JWT_SECRET,
        { expiresIn: '15m' },
    );
};

const createRefreshToken = (userId: string, email: string): string => {
    return jwt.sign(
        { userId, email },
        REFRESH_TOKEN_SECRET,
        { expiresIn: '7d' },
    );
};

/**
 * POST /auth/register
 */
export const register = async (
    req: Request<Record<string, never>, unknown, RegisterBody>,
    res: Response,
): Promise<void> => {
    try {
        const name = req.body.name?.trim();
        const email = req.body.email?.trim().toLowerCase();
        const password = req.body.password;

        if (!name || !email || !password) {
            res.status(400).json({
                message: 'Name, email and password are required',
            });
            return;
        }

        if (password.length < 6) {
            res.status(400).json({
                message: 'Password must contain at least 6 characters',
            });
            return;
        }

        const existingUser = await UserModel.findOne({ email });

        if (existingUser) {
            res.status(409).json({
                message: 'An account with this email already exists',
            });
            return;
        }

        const hashedPassword = await bcrypt.hash(password, 12);

        const user = await UserModel.create({
            name,
            email,
            password: hashedPassword,
        });

        const userId = user._id.toString();
        const accessToken = createAccessToken(userId, user.email);
        const refreshTokenValue = createRefreshToken(userId, user.email);

        user.refreshToken = refreshTokenValue;
        await user.save();

        res.status(201).json({
            message: 'Registration successful',
            user: {
                id: userId,
                name: user.name,
                email: user.email,
            },
            accessToken,
            refreshToken: refreshTokenValue,
        });
    } catch (error) {
        console.error('Register error:', error);

        res.status(500).json({
            message: 'Unable to register user',
        });
    }
};

/**
 * POST /auth/login
 */
export const login = async (
    req: Request<Record<string, never>, unknown, LoginBody>,
    res: Response,
): Promise<void> => {
    try {
        const email = req.body.email?.trim().toLowerCase();
        const password = req.body.password;

        if (!email || !password) {
            res.status(400).json({
                message: 'Email and password are required',
            });
            return;
        }

        const user = await UserModel.findOne({ email });

        if (!user) {
            res.status(401).json({
                message: 'Invalid email or password',
            });
            return;
        }

        const passwordMatches = await bcrypt.compare(
            password,
            user.password,
        );

        if (!passwordMatches) {
            res.status(401).json({
                message: 'Invalid email or password',
            });
            return;
        }

        const userId = user._id.toString();
        const accessToken = createAccessToken(userId, user.email);
        const refreshTokenValue = createRefreshToken(userId, user.email);

        user.refreshToken = refreshTokenValue;
        await user.save();

        res.status(200).json({
            message: 'Login successful',
            user: {
                id: userId,
                name: user.name,
                email: user.email,
            },
            accessToken,
            refreshToken: refreshTokenValue,
        });
    } catch (error) {
        console.error('Login error:', error);

        res.status(500).json({
            message: 'Unable to log in',
        });
    }
};

/**
 * POST /auth/refresh
 */
export const refreshToken = async (
    req: Request<Record<string, never>, unknown, RefreshTokenBody>,
    res: Response,
): Promise<void> => {
    try {
        const refreshTokenValue = req.body.refreshToken;

        if (!refreshTokenValue) {
            res.status(400).json({
                message: 'Refresh token is required',
            });
            return;
        }

        const payload = jwt.verify(
            refreshTokenValue,
            REFRESH_TOKEN_SECRET,
        ) as {
            userId: string;
            email: string;
        };

        const user = await UserModel.findById(payload.userId);

        if (!user || user.refreshToken !== refreshTokenValue) {
            res.status(401).json({
                message: 'Invalid refresh token',
            });
            return;
        }

        const accessToken = createAccessToken(
            user._id.toString(),
            user.email,
        );

        res.status(200).json({ accessToken });
    } catch (error) {
        res.status(401).json({
            message: 'Invalid or expired refresh token',
        });
    }
};

/**
 * POST /auth/logout
 *
 * Body:
 * {
 *   "refreshToken": "..."
 * }
 */
export const logout = async (
    req: Request<Record<string, never>, unknown, Partial<RefreshTokenBody>>,
    res: Response,
): Promise<void> => {
    try {
        const refreshTokenValue = req.body.refreshToken;

        if (refreshTokenValue) {
            await UserModel.updateOne(
                { refreshToken: refreshTokenValue },
                { $unset: { refreshToken: 1 } },
            );
        }

        res.status(200).json({
            message: 'Logout successful',
        });
    } catch (error) {
        console.error('Logout error:', error);

        res.status(500).json({
            message: 'Unable to log out',
        });
    }
};

/**
 * GET /events
 */
export const getEvents = async (
    req: Request,
    res: Response,
): Promise<void> => {
    try {
        const events = await EventModel.find()
            .sort({ date: 1 })
            .lean();

        res.status(200).json({ events });
    } catch (error) {
        console.error('Get events error:', error);

        res.status(500).json({
            message: 'Unable to retrieve events',
        });
    }
};

/**
 * GET /events/:id
 */
export const getEventById = async (
    req: Request<{ id: string }>,
    res: Response,
): Promise<void> => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            res.status(400).json({
                message: 'Invalid event ID',
            });
            return;
        }

        const event = await EventModel.findById(id).lean();

        if (!event) {
            res.status(404).json({
                message: 'Event not found',
            });
            return;
        }

        res.status(200).json({ event });
    } catch (error) {
        console.error('Get event error:', error);

        res.status(500).json({
            message: 'Unable to retrieve event',
        });
    }
};

/**
 * POST /events/:id/book
 *
 * Body:
 * {
 *   "seats": ["A1", "A2"]
 * }
 */
export const bookEvent = async (
    req: AuthRequest,
    res: Response,
): Promise<void> => {
    const session = await mongoose.startSession();

    try {
        const eventId = req.params.id;
        const requestedSeats = (req.body as BookEventBody).seats;

        if (!req.user) {
            res.status(401).json({
                message: 'Authentication required',
            });
            return;
        }

        if (!mongoose.isValidObjectId(eventId)) {
            res.status(400).json({
                message: 'Invalid event ID',
            });
            return;
        }

        if (!Array.isArray(requestedSeats) || requestedSeats.length === 0) {
            res.status(400).json({
                message: 'Select at least one seat',
            });
            return;
        }

        const normalizedSeats = requestedSeats.map((seat) =>
            seat.trim().toUpperCase(),
        );

        const uniqueSeats = [...new Set(normalizedSeats)];

        if (
            uniqueSeats.length !== normalizedSeats.length ||
            uniqueSeats.some((seat) => !seat)
        ) {
            res.status(400).json({
                message: 'Seat numbers must be valid and unique',
            });
            return;
        }

        let createdBookingId: string | undefined;

        await session.withTransaction(async () => {
            const event = await EventModel.findById(eventId).session(session);

            if (!event) {
                throw new Error('EVENT_NOT_FOUND');
            }

            if (event.date.getTime() <= Date.now()) {
                throw new Error('EVENT_ALREADY_STARTED');
            }


            const seatMap = new Map(
                event.seats.map((seat) => [
                    seat.seatNumber.trim().toUpperCase(),
                    seat,
                ]),
            );

            const invalidSeats = uniqueSeats.filter(
                (seatNumber) => !seatMap.has(seatNumber),
            );

            if (invalidSeats.length > 0) {
                const error = new Error('SEAT_NOT_FOUND');

                Object.assign(error, {
                    invalidSeats,
                });

                throw error;
            }

            const selectedSeats = uniqueSeats
                .map((seatNumber) => seatMap.get(seatNumber))
                .filter((seat): seat is IEventSeat => seat !== undefined);

            if (selectedSeats.length !== uniqueSeats.length) {
                throw new Error('SEAT_NOT_FOUND');
            }

            if (selectedSeats.some((seat) => seat.booked)) {
                throw new Error('SEAT_ALREADY_BOOKED');
            }

            const total = selectedSeats.reduce(
                (sum, seat) => sum + (seat?.price ?? 0),
                0,
            );

            const updateResult = await EventModel.updateOne(
                {
                    _id: eventId,
                    seats: {
                        $not: {
                            $elemMatch: {
                                seatNumber: { $in: uniqueSeats },
                                booked: true,
                            },
                        },
                    },
                },
                {
                    $set: {
                        'seats.$[seat].booked': true,
                    },
                },
                {
                    arrayFilters: [
                        {
                            'seat.seatNumber': { $in: uniqueSeats },
                            'seat.booked': false,
                        },
                    ],
                    session,
                },
            );

            if (updateResult.modifiedCount !== 1) {
                throw new Error('SEAT_ALREADY_BOOKED');
            }

            const bookings = await BookingModel.create(
                [
                    {
                        user: req.user!.userId,
                        event: eventId,
                        seats: uniqueSeats,
                        total,
                        status: 'confirmed',
                    },
                ],
                { session },
            );

            createdBookingId = bookings[0]._id.toString();
        });

        const booking = await BookingModel.findById(createdBookingId)
            .populate('event', 'name venue date')
            .lean();

        res.status(201).json({
            message: 'Event booked successfully',
            booking,
        });
    } catch (error) {
        const message =
            error instanceof Error ? error.message : 'UNKNOWN_ERROR';

        if (message === 'EVENT_NOT_FOUND') {
            res.status(404).json({ message: 'Event not found' });
            return;
        }

        if (message === 'EVENT_ALREADY_STARTED') {
            res.status(400).json({
                message: 'This event has already started',
            });
            return;
        }

        if (message === 'SEAT_NOT_FOUND') {
            const invalidSeats =
                error instanceof Error &&
                    'invalidSeats' in error &&
                    Array.isArray(error.invalidSeats)
                    ? error.invalidSeats
                    : [];

            res.status(400).json({
                message: 'One or more selected seats do not exist',
                invalidSeats,
            });
            return;
        }

        if (message === 'SEAT_ALREADY_BOOKED') {
            res.status(409).json({
                message: 'One or more selected seats are already booked',
            });
            return;
        }

        console.error('Book event error:', error);

        res.status(500).json({
            message: 'Unable to book event',
        });
    } finally {
        await session.endSession();
    }
};

/**
 * GET /bookings
 */
export const getUserBookings = async (
    req: AuthRequest,
    res: Response,
): Promise<void> => {
    try {
        if (!req.user) {
            res.status(401).json({
                message: 'Authentication required',
            });
            return;
        }

        const bookings = await BookingModel.find({
            user: req.user.userId,
        })
            .populate('event', 'name venue description date')
            .sort({ createdAt: -1 })
            .lean();

        res.status(200).json({ bookings });
    } catch (error) {
        console.error('Get bookings error:', error);

        res.status(500).json({
            message: 'Unable to retrieve bookings',
        });
    }
};

/**
 * POST /bookings/:id/cancel
 */
export const cancelBooking = async (
    req: AuthRequest,
    res: Response,
): Promise<void> => {
    const session = await mongoose.startSession();

    try {
        const bookingId = req.params.id;

        if (!req.user) {
            res.status(401).json({
                message: 'Authentication required',
            });
            return;
        }

        if (!mongoose.isValidObjectId(bookingId)) {
            res.status(400).json({
                message: 'Invalid booking ID',
            });
            return;
        }

        await session.withTransaction(async () => {
            const booking = await BookingModel.findOne({
                _id: bookingId,
                user: req.user!.userId,
            }).session(session);

            if (!booking) {
                throw new Error('BOOKING_NOT_FOUND');
            }

            if (booking.status === 'cancelled') {
                throw new Error('BOOKING_ALREADY_CANCELLED');
            }

            const event = await EventModel.findById(booking.event).session(
                session,
            );

            if (event && event.date.getTime() <= Date.now()) {
                throw new Error('EVENT_ALREADY_STARTED');
            }

            await EventModel.updateOne(
                { _id: booking.event },
                {
                    $set: {
                        'seats.$[seat].booked': false,
                    },
                },
                {
                    arrayFilters: [
                        {
                            'seat.seatNumber': { $in: booking.seats },
                        },
                    ],
                    session,
                },
            );

            booking.status = 'cancelled';
            await booking.save({ session });
        });

        const cancelledBooking = await BookingModel.findById(bookingId)
            .populate('event', 'name venue date')
            .lean();

        res.status(200).json({
            message: 'Booking cancelled successfully',
            booking: cancelledBooking,
        });
    } catch (error) {
        const message =
            error instanceof Error ? error.message : 'UNKNOWN_ERROR';

        if (message === 'BOOKING_NOT_FOUND') {
            res.status(404).json({
                message: 'Booking not found',
            });
            return;
        }

        if (message === 'BOOKING_ALREADY_CANCELLED') {
            res.status(409).json({
                message: 'Booking is already cancelled',
            });
            return;
        }

        if (message === 'EVENT_ALREADY_STARTED') {
            res.status(400).json({
                message: 'A booking cannot be cancelled after the event starts',
            });
            return;
        }

        console.error('Cancel booking error:', error);

        res.status(500).json({
            message: 'Unable to cancel booking',
        });
    } finally {
        await session.endSession();
    }
};


interface DummySeat {
    seatNumber: string;
    category: string;
    price: number;
    booked: boolean;
}

export const getSeatSelectionEvent = async (
    req: Request,
    res: Response,
): Promise<void> => {
    try {
        const eventId = req.params.id;

        if (!mongoose.isValidObjectId(eventId)) {
            res.status(400).json({
                message: 'Invalid event ID',
            });
            return;
        }

        const event = await EventModel.findById(eventId)
            .select('name venue description date seats')
            .lean();

        if (!event) {
            res.status(404).json({
                message: 'Event not found',
            });
            return;
        }

        res.status(200).json({
            event: {
                _id: event._id.toString(),
                name: event.name,
                venue: event.venue,
                description: event.description,
                date: event.date,
                seats: event.seats.map((seat) => ({
                    seatNumber: seat.seatNumber,
                    category: seat.category,
                    price: seat.price,
                    booked: seat.booked,
                })),
            },
        });
    } catch (error) {
        console.error('Get seat-selection event error:', error);

        res.status(500).json({
            message: 'Unable to load seat selection',
        });
    }
};
export const seedEvents = async (): Promise<void> => {
    try {
        const existingEventCount = await EventModel.countDocuments();

        if (existingEventCount > 0) {
            console.log('Events already exist. Skipping seed.');
            return;
        }

        const events = [
            {
                name: 'Arijit Singh Live Concert',
                venue: 'Jawaharlal Nehru Stadium, Delhi',
                description: 'A live music concert featuring Arijit Singh.',
                date: new Date('2026-10-10T18:30:00.000Z'),
                seats: [
                    {
                        seatNumber: 'A1',
                        category: 'VIP',
                        price: 5000,
                        booked: false,
                    },
                    {
                        seatNumber: 'A2',
                        category: 'VIP',
                        price: 5000,
                        booked: false,
                    },
                    {
                        seatNumber: 'B1',
                        category: 'Premium',
                        price: 3000,
                        booked: false,
                    },
                    {
                        seatNumber: 'B2',
                        category: 'Premium',
                        price: 3000,
                        booked: false,
                    },
                    {
                        seatNumber: 'C1',
                        category: 'Regular',
                        price: 1500,
                        booked: false,
                    },
                    {
                        seatNumber: 'C2',
                        category: 'Regular',
                        price: 1500,
                        booked: false,
                    },
                ],
            },
            {
                name: 'India Tech Conference 2026',
                venue: 'Bangalore International Exhibition Centre',
                description:
                    'A technology conference featuring developers and industry leaders.',
                date: new Date('2026-11-15T04:30:00.000Z'),
                seats: [
                    {
                        seatNumber: 'A1',
                        category: 'Executive',
                        price: 4000,
                        booked: false,
                    },
                    {
                        seatNumber: 'A2',
                        category: 'Executive',
                        price: 4000,
                        booked: false,
                    },
                    {
                        seatNumber: 'B1',
                        category: 'General',
                        price: 2000,
                        booked: false,
                    },
                    {
                        seatNumber: 'B2',
                        category: 'General',
                        price: 2000,
                        booked: false,
                    },
                ],
            },
            {
                name: 'Stand-Up Comedy Night',
                venue: 'The Comedy Theatre, Mumbai',
                description: 'An evening of live stand-up comedy performances.',
                date: new Date('2026-12-05T14:00:00.000Z'),
                seats: [
                    {
                        seatNumber: 'A1',
                        category: 'Front Row',
                        price: 2000,
                        booked: false,
                    },
                    {
                        seatNumber: 'A2',
                        category: 'Front Row',
                        price: 2000,
                        booked: false,
                    },
                    {
                        seatNumber: 'B1',
                        category: 'Regular',
                        price: 1000,
                        booked: false,
                    },
                    {
                        seatNumber: 'B2',
                        category: 'Regular',
                        price: 1000,
                        booked: false,
                    },
                ],
            },
        ];

        await EventModel.insertMany(events);

        console.log(`${events.length} sample events created successfully.`);
    } catch (error) {
        console.error('Event seeding failed:', error);
        throw error;
    }
};