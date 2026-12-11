import { faker } from '@faker-js/faker';
import { ORDER_STATUS, DELIVERY_PRIORITY } from '../constants/index.js';

const ORDER_STATUSES = Object.values(ORDER_STATUS);
const PRIORITIES = Object.values(DELIVERY_PRIORITY);

const generateMockItems = () => {
    const itemsCount = faker.number.int({ min: 1, max: 4 });

    return Array.from({ length: itemsCount }, () => ({
        name: faker.commerce.productName(),
        quantity: faker.number.int({ min: 1, max: 5 }),
        price: Number(faker.commerce.price({ min: 500, max: 15000, dec: 0 }))
    }));
};

export const generateMockOrder = (customerId = null) => {
    const items = generateMockItems();
    const total = items.reduce((acc, item) => acc + item.quantity * item.price, 0);

    return {
        customer: customerId,
        items,
        deliveryAddress: faker.location.streetAddress(true),
        total,
        status: faker.helpers.arrayElement(ORDER_STATUSES),
        priority: faker.helpers.arrayElement(PRIORITIES)
    };
};

export const generateMockOrders = (qty = 10, customerIds = []) => {
    return Array.from({ length: qty }, () => {
        const randomCustomerId =
            customerIds.length > 0 ? faker.helpers.arrayElement(customerIds) : null;

        return generateMockOrder(randomCustomerId);
    });
};