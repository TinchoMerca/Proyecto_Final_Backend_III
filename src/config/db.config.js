import mongoose from 'mongoose';
import { config } from './env.config.js';

export const connectDB = async () => {
    try {
        await mongoose.connect(config.mongoUri);
        console.log(`MongoDB conectado correctamente [${config.nodeEnv}]`);
    } catch (error) {
        console.error('Error al conectar con MongoDB:', error.message);
        process.exit(1);
    }
}
