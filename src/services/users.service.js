import { usersRepository } from '../repositories/users.repository.js';
import { USER_ROLES } from '../constants/index.js';

const VALID_ROLES = Object.values(USER_ROLES);

const createHttpError = (message, statusCode) => {
    const error = new Error(message);
    error.statusCode = statusCode;
    return error;
};

class UsersService {
    async getAll({ role } = {}) {
        const filter = {};

        if (role) {
            if (!VALID_ROLES.includes(role)) {
                throw createHttpError(
                    `Rol inválido. Valores permitidos: ${VALID_ROLES.join(', ')}`,
                    400
                );
            }
            filter.role = role;
        }

        return usersRepository.getAll(filter);
    }

    async getById(id) {
        const user = await usersRepository.getById(id);
        if (!user) {
            throw createHttpError('Usuario no encontrado', 404);
        }
        return user;
    }

    async create(userData) {
        const { firstName, lastName, email, password, role = USER_ROLES.USER } = userData;

        if (!firstName || !lastName || !email || !password) {
            throw createHttpError(
                'Los campos firstName, lastName, email y password son obligatorios',
                400
            );
        }

        if (!VALID_ROLES.includes(role)) {
            throw createHttpError(
                `Rol inválido. Valores permitidos: ${VALID_ROLES.join(', ')}`,
                400
            );
        }

        const existingUser = await usersRepository.getByEmail(email);
        if (existingUser) {
            throw createHttpError('Ya existe un usuario registrado con ese email', 409);
        }

        return usersRepository.create({
            firstName,
            lastName,
            email,
            password,
            role
        });
    }

    async update(id, updateData) {
        if (updateData.role && !VALID_ROLES.includes(updateData.role)) {
            throw createHttpError(
                `Rol inválido. Valores permitidos: ${VALID_ROLES.join(', ')}`,
                400
            );
        }

        if (updateData.email) {
            const existingUser = await usersRepository.getByEmail(updateData.email);
            if (existingUser && existingUser._id.toString() !== id) {
                throw createHttpError('El email ya está en uso por otro usuario', 409);
            }
        }

        const updatedUser = await usersRepository.updateById(id, updateData);
        if (!updatedUser) {
            throw createHttpError('Usuario no encontrado', 404);
        }

        return updatedUser;
    }

    async delete(id) {
        const deletedUser = await usersRepository.deleteById(id);
        if (!deletedUser) {
            throw createHttpError('Usuario no encontrado', 404);
        }
        return deletedUser;
    }
}

export const usersService = new UsersService();