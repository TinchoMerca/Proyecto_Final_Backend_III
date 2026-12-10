import { productsService } from '../services/products.service.js';

export const productsController = {
    getAll: async (req, res) => {
        try {
            const onlyAvailable = req.query.available === 'true';
            const products = await productsService.getProducts({ onlyAvailable });
            res.status(200).json({ status: 'success', payload: products });
        } catch (error) {
            res.status(error.statusCode || 500).json({ status: 'error', error: error.message });
        }
    },

    getById: async (req, res) => {
        try {
            const product = await productsService.getProductById(req.params.id);
            res.status(200).json({ status: 'success', payload: product });
        } catch (error) {
            res.status(error.statusCode || 500).json({ status: 'error', error: error.message });
        }
    },

    create: async (req, res) => {
        try {
            const newProduct = await productsService.createProduct(req.body);
            res.status(201).json({ status: 'success', payload: newProduct });
        } catch (error) {
            res.status(error.statusCode || 500).json({ status: 'error', error: error.message });
        }
    },

    update: async (req, res) => {
        try {
            const updated = await productsService.updateProduct(req.params.id, req.body);
            res.status(200).json({ status: 'success', payload: updated });
        } catch (error) {
            res.status(error.statusCode || 500).json({ status: 'error', error: error.message });
        }
    },

    delete: async (req, res) => {
        try {
            const deleted = await productsService.deleteProduct(req.params.id);
            res.status(200).json({ status: 'success', payload: deleted });
        } catch (error) {
            res.status(error.statusCode || 500).json({ status: 'error', error: error.message });
        }
    },
};