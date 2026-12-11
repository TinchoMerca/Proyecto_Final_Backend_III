import UserModel from '../models/user.model.js';

const DEFAULT_PROJECTION = { password: 0, __v: 0 };

class UsersRepository {
    async getAll(filter = {}) {
        return UserModel.find(filter, DEFAULT_PROJECTION)
            .sort({ createdAt: -1 })
            .lean();
    }

    async getById(id) {
        return UserModel.findById(id, DEFAULT_PROJECTION).lean();
    }

    async getByEmail(email) {
        return UserModel.findOne({ email: email.toLowerCase().trim() }, DEFAULT_PROJECTION).lean();
    }

    async create(userData) {
        const createdUser = await UserModel.create(userData);
        const { password, __v, ...safeUser } = createdUser.toObject();
        return safeUser;
    }

    async updateById(id, updateData) {
        return UserModel.findByIdAndUpdate(id, updateData, {
            new: true,
            runValidators: true,
            projection: DEFAULT_PROJECTION
        }).lean();
    }

    async deleteById(id) {
        return UserModel.findByIdAndDelete(id, {
            projection: DEFAULT_PROJECTION
        }).lean();
    }

    async insertMany(usersArray) {
        const inserted = await UserModel.insertMany(usersArray);
        return inserted.map((doc) => {
            const { password, __v, ...safeUser } = doc.toObject();
            return safeUser;
        });
    }
}

export const usersRepository = new UsersRepository();