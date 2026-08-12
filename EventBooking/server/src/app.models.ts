import mongoose, { Schema, Document, Types } from 'mongoose';

export interface IUser extends Document {
    name: string;
    email: string;
    password: string;
    refreshToken?: string;
    createdAt: Date;
}

export interface IEventSeat {
    seatNumber: string;
    category: string;
    price: number;
    booked: boolean;
}

export interface IEvent extends Document {
    name: string;
    venue: string;
    description: string;
    date: Date;
    seats: IEventSeat[];
    createdAt: Date;
}

export interface IBooking extends Document {
    user: Types.ObjectId;
    event: Types.ObjectId;
    seats: string[];
    total: number;
    status: 'confirmed' | 'cancelled';
    createdAt: Date;
}

const userSchema = new Schema<IUser>({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    refreshToken: { type: String },
    createdAt: { type: Date, default: () => new Date() }
});

const seatSchema = new Schema<IEventSeat>({
    seatNumber: { type: String, required: true },
    category: { type: String, required: true },
    price: { type: Number, required: true },
    booked: { type: Boolean, default: false }
});

const eventSchema = new Schema<IEvent>({
    name: { type: String, required: true },
    venue: { type: String, required: true },
    description: { type: String, required: true },
    date: { type: Date, required: true },
    seats: { type: [seatSchema], default: [] },
    createdAt: { type: Date, default: () => new Date() }
});

const bookingSchema = new Schema<IBooking>({
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    event: { type: Schema.Types.ObjectId, ref: 'Event', required: true },
    seats: { type: [String], required: true },
    total: { type: Number, required: true },
    status: { type: String, enum: ['confirmed', 'cancelled'], default: 'confirmed' },
    createdAt: { type: Date, default: () => new Date() }
});

export const UserModel = mongoose.model<IUser>('User', userSchema);
export const EventModel = mongoose.model<IEvent>('Event', eventSchema);
export const BookingModel = mongoose.model<IBooking>('Booking', bookingSchema);
