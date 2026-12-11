import { generateMockUsers, generateMockDrivers } from '../mocks/users.mock.js';
import { generateMockOrders } from '../mocks/orders.mock.js';
import { generateMockDeliveries } from '../mocks/deliveries.mock.js';
import { usersRepository } from '../repositories/users.repository.js';
import { ordersRepository } from '../repositories/orders.repository.js';
import { deliveriesRepository } from '../repositories/deliveries.repository.js';
import { USER_ROLES } from '../constants/index.js';

const MAX_MOCK_ITEMS = 100;

const createHttpError = (message, statusCode) => {
    const error = new Error(message);
    error.statusCode = statusCode;
    return error;
};

const validateQuantity = (value, fieldName, { allowZero = false } = {}) => {
    const parsed = Number(value);

    if (!Number.isInteger(parsed)) {
        throw createHttpError(`El campo "${fieldName}" debe ser un número entero`, 400);
    }
    if (allowZero ? parsed < 0 : parsed <= 0) {
        throw createHttpError(
            `El campo "${fieldName}" debe ser ${allowZero ? 'mayor o igual a 0' : 'mayor a 0'}`,
            400
        );
    }
    if (parsed > MAX_MOCK_ITEMS) {
        throw createHttpError(
            `El campo "${fieldName}" no puede superar el máximo permitido (${MAX_MOCK_ITEMS})`,
            400
        );
    }

    return parsed;
};

class MocksService {
    // --- Métodos GET: solo generan en memoria, NO guardan en MongoDB ---

    async getMockUsers(qty = 10) {
        const validQty = validateQuantity(qty, 'qty');
        return generateMockUsers(validQty);
    }

    async getMockDrivers(qty = 5) {
        const validQty = validateQuantity(qty, 'qty');
        return generateMockDrivers(validQty);
    }

    getMockOrders(qty = 10) {
        const validQty = validateQuantity(qty, 'qty');
        return generateMockOrders(validQty);
    }

    getMockDeliveries(qty = 10) {
        const validQty = validateQuantity(qty, 'qty');
        return generateMockDeliveries(validQty);
    }

    // --- Método POST: genera e inserta en MongoDB respetando relaciones ---

    async generateAndSeedData({ users = 0, drivers = 0, orders = 0, deliveries = 0 } = {}) {
        const usersQty = validateQuantity(users, 'users', { allowZero: true });
        const driversQty = validateQuantity(drivers, 'drivers', { allowZero: true });
        const ordersQty = validateQuantity(orders, 'orders', { allowZero: true });
        const deliveriesQty = validateQuantity(deliveries, 'deliveries', { allowZero: true });

        if (usersQty + driversQty + ordersQty + deliveriesQty === 0) {
            throw createHttpError(
                'Debés indicar al menos una cantidad mayor a 0 (users, drivers, orders o deliveries)',
                400
            );
        }

        // 1. Insertar usuarios y repartidores
        let insertedUsers = [];
        let insertedDrivers = [];

        if (usersQty > 0) {
            const mockUsers = await generateMockUsers(usersQty);
            insertedUsers = await usersRepository.insertMany(mockUsers);
        }

        if (driversQty > 0) {
            const mockDrivers = await generateMockDrivers(driversQty);
            insertedDrivers = await usersRepository.insertMany(mockDrivers);
        }

        // 2. Insertar pedidos asociados a usuarios reales (recién creados o ya existentes en DB)
        let insertedOrders = [];

        if (ordersQty > 0) {
            let availableCustomers = insertedUsers;

            if (availableCustomers.length === 0) {
                availableCustomers = await usersRepository.getAll();
            }
            if (availableCustomers.length === 0) {
                throw createHttpError(
                    'No hay usuarios disponibles en la base de datos para asociar a los pedidos. Enviá "users" mayor a 0.',
                    400
                );
            }

            const customerIds = availableCustomers.map((user) => user._id);
            const mockOrders = generateMockOrders(ordersQty, customerIds);
            insertedOrders = await ordersRepository.insertMany(mockOrders);
        }

        // 3. Insertar entregas asociadas a pedidos reales y, si hay, a repartidores con rol DRIVER
        let insertedDeliveries = [];

        if (deliveriesQty > 0) {
            let availableOrders = insertedOrders;

            if (availableOrders.length === 0) {
                availableOrders = await ordersRepository.getAll();
            }
            if (availableOrders.length === 0) {
                throw createHttpError(
                    'No hay pedidos disponibles en la base de datos para asociar a las entregas. Enviá "orders" mayor a 0.',
                    400
                );
            }

            let availableDrivers = insertedDrivers;

            if (availableDrivers.length === 0) {
                availableDrivers = await usersRepository.getAll({ role: USER_ROLES.DRIVER });
            }

            const orderIds = availableOrders.map((order) => order._id);
            const driverIds = availableDrivers.map((driver) => driver._id);

            const mockDeliveries = generateMockDeliveries(deliveriesQty, orderIds, driverIds);
            insertedDeliveries = await deliveriesRepository.insertMany(mockDeliveries);
        }

        return {
            inserted: {
                users: insertedUsers.length,
                drivers: insertedDrivers.length,
                orders: insertedOrders.length,
                deliveries: insertedDeliveries.length
            },
            data: {
                users: insertedUsers,
                drivers: insertedDrivers,
                orders: insertedOrders,
                deliveries: insertedDeliveries
            }
        };
    }
}

export const mocksService = new MocksService();