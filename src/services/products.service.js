import { productsRepository } from '../repositories/products.repository.js';
import { PRODUCT_STATUS } from '../constants/index.js';

export const productsService = {
    getProducts: async ({ onlyAvailable = false } = {}) => {
        const products = await productsRepository.getAll();

        if (onlyAvailable) {
            return products.filter(
                (product) => product.stock > 0 && product.status === PRODUCT_STATUS.AVAILABLE
            );
        }

        return products;
    },

    getProductById: async (id) => {
        const product = await productsRepository.getById(id);
        if (!product) {
            const error = new Error('Producto no encontrado');
            error.statusCode = 404;
            throw error;
        }
        return product;
    },

    createProduct: async (productData) => {
        const { name, price, stock = 0 } = productData;

        if (!name || price === undefined) {
            const error = new Error('Los campos "name" y "price" son obligatorios');
            error.statusCode = 400;
            throw error;
        }

        if (price < 0 || stock < 0) {
            const error = new Error('El precio y el stock no pueden ser negativos');
            error.statusCode = 400;
            throw error;
        }

        const status = stock > 0 ? PRODUCT_STATUS.AVAILABLE : PRODUCT_STATUS.OUT_OF_STOCK;

        return productsRepository.create({
            ...productData,
            stock,
            status,
        });
    },

    updateProduct: async (id, updateData) => {
        const dataToUpdate = { ...updateData };

        if (dataToUpdate.stock !== undefined) {
            if (dataToUpdate.stock < 0) {
                const error = new Error('El stock no puede ser negativo');
                error.statusCode = 400;
                throw error;
            }
            dataToUpdate.status =
                dataToUpdate.stock > 0 ? PRODUCT_STATUS.AVAILABLE : PRODUCT_STATUS.OUT_OF_STOCK;
        }

        const updated = await productsRepository.updateById(id, dataToUpdate);
        if (!updated) {
            const error = new Error('Producto no encontrado');
            error.statusCode = 404;
            throw error;
        }

        return updated;
    },

    deleteProduct: async (id) => {
        const deleted = await productsRepository.deleteById(id);
        if (!deleted) {
            const error = new Error('Producto no encontrado');
            error.statusCode = 404;
            throw error;
        }
        return deleted;
    },
};