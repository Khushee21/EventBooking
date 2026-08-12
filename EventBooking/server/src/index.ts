import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import router from './app.routes';
import { errorHandler } from './app.midleware';
import { seedEvents } from './app.controller';

dotenv.config();

const app = express();
const port = process.env.PORT || 5000;
const mongoUrl = process.env.MONGODBURL || 'mongodb://localhost:27017/eventbooking';

app.use(cors({ origin: ['http://localhost:5173'], credentials: true }));
app.use(express.json());
app.use(cookieParser());
app.use('/api', router);
app.use(errorHandler);

mongoose
    .connect(mongoUrl)
    .then(async () => {
        console.log('Connected to MongoDB');
        await seedEvents();
        app.listen(port, () => {
            console.log(`Server running on http://localhost:${port}`);
        });
    })
    .catch((error) => {
        console.error('MongoDB connection failed', error);
        process.exit(1);
    });
