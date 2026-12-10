import { usersService } from '../services/users.service.js';

const handleControllerError = (res, error) => {
    if (error.name === 'CastError') {
        return res.status(400).json({ status: 'error', error: 'ID de usuario inválido' });
    }
    const statusCode = error.statusCode || 500;
    return res.status(statusCode).json({
        status: 'error',
        error: error.message || 'Error interno del servidor'
    });
};

class UsersController {
    async getAll(req, res) {
        try {
            const { role } = req.query;
            const users = await usersService.getAll({ role });
            return res.status(200).json({ status: 'success', payload: users });
        } catch (error) {
            return handleControllerError(res, error);
        }
    }

    async getById(req, res) {
        try {
            const user = await usersService.getById(req.params.id);
            return res.status(200).json({ status: 'success', payload: user });
        } catch (error) {
            return handleControllerError(res, error);
        }
    }

    async create(req, res) {
        try {
            const newUser = await usersService.create(req.body);
            return res.status(201).json({ status: 'success', payload: newUser });
        } catch (error) {
            return handleControllerError(res, error);
        }
    }

    async update(req, res) {
        try {
            const updatedUser = await usersService.update(req.params.id, req.body);
            return res.status(200).json({ status: 'success', payload: updatedUser });
        } catch (error) {
            return handleControllerError(res, error);
        }
    }

    async delete(req, res) {
        try {
            const deletedUser = await usersService.delete(req.params.id);
            return res.status(200).json({ status: 'success', payload: deletedUser });
        } catch (error) {
            return handleControllerError(res, error);
        }
    }
}

export const usersController = new UsersController();