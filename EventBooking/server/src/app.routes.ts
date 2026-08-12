import express from 'express';
import {
  register,
  login,
  refreshToken,
  logout,
  getEvents,
  getEventById,
  bookEvent,
  getUserBookings,
  cancelBooking,
  getSeatSelectionEvent
} from './app.controller';
import { authMiddleware } from './app.midleware';

const router = express.Router();

router.post('/auth/register', register);
router.post('/auth/login', login);
router.post('/auth/refresh', refreshToken);
router.post('/auth/logout', logout);

router.get('/events', getEvents);
router.get('/events/:id', getEventById);
router.post('/events/:id/book', authMiddleware, bookEvent);
router.get('/bookings', authMiddleware, getUserBookings);
router.post('/bookings/:id/cancel', authMiddleware, cancelBooking);
router.get('/:id/seat-selection', authMiddleware, getSeatSelectionEvent);

export default router;
