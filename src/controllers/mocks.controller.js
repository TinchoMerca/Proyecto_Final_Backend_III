import { mocksService } from '../services/mocks.service.js';

const handleControllerError = (res, error) => {
    const statusCode = error.statusCode || 500;
    return res.status(statusCode).json({
        status: 'error',
        error: error.message || 'Error interno del servidor'
    });
};

class MocksController {
    async getMockUsers(req, res) {
        try {
            const qty = req.query.qty ?? 10;
            const users = await mocksService.getMockUsers(qty);
            return res.status(200).json({ status: 'success', total: users.length, payload: users });
        } catch (error) {
            return handleControllerError(res, error);
        }
    }

    async getMockDrivers(req, res) {
        try {
            const qty = req.query.qty ?? 5;
            const drivers = await mocksService.getMockDrivers(qty);
            return res.status(200).json({ status: 'success', total: drivers.length, payload: drivers });
        } catch (error) {
            return handleControllerError(res, error);
        }
    }

    getMockOrders(req, res) {
        try {
            const qty = req.query.qty ?? 10;
            const orders = mocksService.getMockOrders(qty);
            return res.status(200).json({ status: 'success', total: orders.length, payload: orders });
        } catch (error) {
            return handleControllerError(res, error);
        }
    }

    getMockDeliveries(req, res) {
        try {
            const qty = req.query.qty ?? 10;
            const deliveries = mocksService.getMockDeliveries(qty);
            return res
                .status(200)
                .json({ status: 'success', total: deliveries.length, payload: deliveries });
        } catch (error) {
            return handleControllerError(res, error);
        }
    }

    async generateData(req, res) {
        try {
            const result = await mocksService.generateAndSeedData(req.body);
            return res.status(201).json({
                status: 'success',
                message: 'Datos de prueba insertados correctamente en MongoDB',
                inserted: result.inserted,
                payload: result.data
            });
        } catch (error) {
            return handleControllerError(res, error);
        }
    }
}

export const mocksController = new MocksController();