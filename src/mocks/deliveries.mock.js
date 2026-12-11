import { faker } from '@faker-js/faker';
import { DELIVERY_STATUS, DELIVERY_PRIORITY } from '../constants/index.js';

const PRIORITIES = Object.values(DELIVERY_PRIORITY);
const ASSIGNED_STATUSES = [
    DELIVERY_STATUS.ASSIGNED,
    DELIVERY_STATUS.PICKED_UP,
    DELIVERY_STATUS.IN_TRANSIT,
    DELIVERY_STATUS.DELIVERED
];

export const generateMockDelivery = (orderId = null, driverId = null) => {
    const status = driverId
        ? faker.helpers.arrayElement(ASSIGNED_STATUSES)
        : DELIVERY_STATUS.PENDING;

    return {
        order: orderId,
        driver: driverId,
        status,
        priority: faker.helpers.arrayElement(PRIORITIES)
    };
};

export const generateMockDeliveries = (qty = 10, orderIds = [], driverIds = []) => {
    return Array.from({ length: qty }, (_, index) => {
        // Si hay pedidos reales, los asignamos; si sobran entregas, elegimos uno al azar
        const orderId =
            orderIds.length > 0
                ? orderIds[index] || faker.helpers.arrayElement(orderIds)
                : null;

        const driverId =
            driverIds.length > 0 ? faker.helpers.arrayElement(driverIds) : null;

        return generateMockDelivery(orderId, driverId);
    });
};