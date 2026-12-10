import { ProductModel } from '../models/product.model.js';

const DEFAULT_PROJECTION = { __v: 0 };

export const productsRepository = {
    getAll: async (filter = {}) => {
        return ProductModel.find(filter, DEFAULT_PROJECTION)
            .sort({ createdAt: -1 })
            .lean();
    },

    getById: async (id) => {
        return ProductModel.findById(id, DEFAULT_PROJECTION).lean();
    },

    create: async (productData) => {
        const created = await ProductModel.create(productData);
        return created.toObject({ versionKey: false });
    },

    updateById: async (id, updateData) => {
        return ProductModel.findByIdAndUpdate(id, updateData, {
            new: true,
            runValidators: true,
            projection: DEFAULT_PROJECTION,
        }).lean();
    },

    deleteById: async (id) => {
        return ProductModel.findByIdAndDelete(id, {
            projection: DEFAULT_PROJECTION,
        }).lean();
    },
};