import express from 'express';
import { config } from './config/env.config.js';
import { connectDB } from './config/db.config.js';
import productsRouter from './routes/products.router.js';
import usersRouter from './routes/users.router.js';
import mocksRouter from './routes/mocks.router.js';

const app = express();

app.use(express.json());
app.use('/api/products', productsRouter);
app.use('/api/users', usersRouter);

if (config.nodeEnv !== 'production') {
    app.use('/api/mocks', mocksRouter);
}

connectDB().then(() => {
    app.listen(config.port, () => {
        console.log(`ShipNow API corriendo en http://localhost:${config.port}`);
    });
});