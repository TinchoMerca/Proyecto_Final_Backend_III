import OrderModel from '../models/order.model.js';

const DEFAULT_PROJECTION = { __v: 0 };

class OrdersRepository {
    async getAll(filter = {}) {
        return OrderModel.find(filter, DEFAULT_PROJECTION)
            .populate('customer', 'firstName lastName email role')
            .sort({ createdAt: -1 })
            .lean();
    }

    async getById(id) {
        return OrderModel.findById(id, DEFAULT_PROJECTION)
            .populate('customer', 'firstName lastName email role')
            .lean();
    }

    async create(orderData) {
        const created = await OrderModel.create(orderData);
        const { __v, ...cleanOrder } = created.toObject();
        return cleanOrder;
    }

    async insertMany(ordersArray) {
        const inserted = await OrderModel.insertMany(ordersArray);
        return inserted.map((doc) => {
            const { __v, ...cleanOrder } = doc.toObject();
            return cleanOrder;
        });
    }
}

export const ordersRepository = new OrdersRepository();