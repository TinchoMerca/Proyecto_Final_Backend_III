import DeliveryModel from '../models/delivery.model.js';

const DEFAULT_PROJECTION = { __v: 0 };

class DeliveriesRepository {
    async getAll(filter = {}) {
        return DeliveryModel.find(filter, DEFAULT_PROJECTION)
            .populate('order')
            .populate('driver', 'firstName lastName email role isAvailable')
            .sort({ createdAt: -1 })
            .lean();
    }

    async create(deliveryData) {
        const created = await DeliveryModel.create(deliveryData);
        const { __v, ...cleanDelivery } = created.toObject();
        return cleanDelivery;
    }

    async insertMany(deliveriesArray) {
        const inserted = await DeliveryModel.insertMany(deliveriesArray);
        return inserted.map((doc) => {
            const { __v, ...cleanDelivery } = doc.toObject();
            return cleanDelivery;
        });
    }
}

export const deliveriesRepository = new DeliveriesRepository();