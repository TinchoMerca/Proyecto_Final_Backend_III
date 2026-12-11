import { faker } from '@faker-js/faker';
import bcrypt from 'bcrypt';
import { USER_ROLES } from '../constants/index.js';

const MOCK_PASSWORD = 'coder123';
const SALT_ROUNDS = 10;

// Roles generales para usuarios (excluimos DRIVER si queremos diferenciarlos, o incluimos todos)
const ALL_ROLES = Object.values(USER_ROLES);

export const generateMockUser = (hashedPassword, index = 0, forcedRole = null) => {
    const firstName = faker.person.firstName();
    const lastName = faker.person.lastName();
    const role = forcedRole || faker.helpers.arrayElement(ALL_ROLES);

    return {
        firstName,
        lastName,
        email: `${firstName.toLowerCase()}.${lastName.toLowerCase()}.${Date.now()}.${index}@test.com`
            .replace(/[^a-z0-9.@]/g, ''),
        password: hashedPassword,
        role,
        isAvailable: role === USER_ROLES.DRIVER ? faker.datatype.boolean() : true
    };
};

export const generateMockDriver = (hashedPassword, index = 0) => {
    return generateMockUser(hashedPassword, index, USER_ROLES.DRIVER);
};

export const generateMockUsers = async (qty = 10, forcedRole = null) => {
    // Encriptamos la contraseña UNA sola vez antes de generar el lote
    const hashedPassword = await bcrypt.hash(MOCK_PASSWORD, SALT_ROUNDS);

    return Array.from({ length: qty }, (_, index) =>
        generateMockUser(hashedPassword, index, forcedRole)
    );
};

export const generateMockDrivers = async (qty = 5) => {
    return generateMockUsers(qty, USER_ROLES.DRIVER);
};