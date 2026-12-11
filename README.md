# ShipNow API — Backend III (Pre-entrega Módulo 2)

API REST inicial de **ShipNow**, desarrollada desde cero con **Node.js (ES Modules)**, **Express** y **MongoDB (Mongoose)**. El proyecto está organizado bajo una arquitectura profesional por capas (`Router → Controller → Service → Repository → Model`), con configuración de entorno validada al arranque y constantes de dominio centralizadas.

---

## Tecnologías utilizadas

- **Node.js** (`"type": "module"`)
- **Express**
- **MongoDB & Mongoose**
- **dotenv** (gestión de variables de entorno)
- **nodemon** (recarga automática en desarrollo)
- **@faker-js/faker**
- **bcrypt**

---

## Estructura del proyecto

```text
src/
├── config/
│   ├── db.config.js         # Conexión a MongoDB Atlas usando config.mongoUri
│   └── env.config.js        # Carga y validación de variables de entorno (Object.freeze)
├── constants/
│   └── index.js             # Constantes inmutables (USER_ROLES, PRODUCT_STATUS, ORDER_STATUS, DELIVERY_STATUS, DELIVERY_PRIORITY)
├── controllers/
│   ├── mocks.controller.js
│   ├── products.controller.js
│   └── users.controller.js
├── mocks/
│   ├── deliveries.mock.js
│   ├── orders.mock.js
│   └── users.mock.js
├── models/
│   ├── delivery.model.js
│   ├── order.model.js
│   ├── product.model.js
│   └── user.model.js
├── repositories/
│   ├── deliveries.repository.js
│   ├── orders.repository.js
│   ├── products.repository.js
│   └── users.repository.js
├── routes/
│   ├── mocks.router.js
│   ├── products.router.js
│   └── users.router.js
├── services/
│   ├── mocks.service.js
│   ├── products.service.js
│   └── users.service.js
└── app.js                   # Punto de entrada de la aplicación
```

---

## Requisitos previos

- **Node.js** v18 o superior
- Una instancia activa de **MongoDB** (local o **MongoDB Atlas**)

---

## Instalación y ejecución local

1. **Clonar el repositorio:**
   ```bash
   git clone https://github.com/TinchoMerca/Proyecto_Final_Backend_III
   cd Proyecto_Final_Backend_III
   ```

2. **Instalar las dependencias:**
   ```bash
   npm install
   ```

3. **Configurar las variables de entorno:**
   Creá un archivo `.env` en la raíz del proyecto tomando como referencia `.env.example`:
   ```env
   PORT=8080
   MONGODB_URI=mongodb+srv://<usuario>:<password>@<cluster>.mongodb.net/shipnow
   NODE_ENV=development
   ```
   > **Validación al arranque:** `src/config/env.config.js` valida la presencia de `PORT`, `MONGODB_URI` y `NODE_ENV` al iniciar la aplicación. Si falta alguna variable crítica, la app lanza un error descriptivo y detiene su ejecución. No existen llamadas directas a `process.env` fuera de `src/config/`.

4. **Ejecutar el servidor:**
   - **Modo desarrollo** (con `nodemon`):
     ```bash
     npm run dev
     ```
   - **Modo producción:**
     ```bash
     npm start
     ```

---

## Endpoints disponibles

### Products (`/api/products`)

| Método | Endpoint | Descripción |
| :--- | :--- | :--- |
| `GET` | `/api/products` | Lista todos los productos. Soporta filtro `?onlyAvailable=true`. |
| `GET` | `/api/products/:id` | Obtiene un producto por su ID. |
| `POST` | `/api/products` | Crea un nuevo producto (calcula `status` automáticamente según `stock` usando `PRODUCT_STATUS`). |
| `PUT` | `/api/products/:id` | Actualiza un producto existente por su ID. |
| `DELETE` | `/api/products/:id` | Elimina un producto por su ID. |

### Users (`/api/users`)

| Método | Endpoint | Descripción |
| :--- | :--- | :--- |
| `GET` | `/api/users` | Lista todos los usuarios. Soporta filtro `?role=admin` o `?role=user`. |
| `GET` | `/api/users/:id` | Obtiene un usuario por su ID. |
| `POST` | `/api/users` | Crea un nuevo usuario (valida el rol contra `USER_ROLES` y evita emails duplicados devolviendo `409 Conflict`). |
| `PUT` | `/api/users/:id` | Actualiza un usuario existente por su ID. |
| `DELETE` | `/api/users/:id` | Elimina un usuario por su ID. |

### Módulo de Mocking y carga de datos de prueba (`/api/mocks`)

> Disponible únicamente cuando `NODE_ENV` es distinto de `production`.

Permite generar datos simulados realistas (con `@faker-js/faker` y contraseñas encriptadas con `bcrypt`) respetando los modelos reales de MongoDB, sus relaciones y las constantes del dominio (`USER_ROLES`, `ORDER_STATUS`, `DELIVERY_STATUS`, `DELIVERY_PRIORITY`).

#### 1. Endpoints de simulación (no guardan en MongoDB)

| Método | Endpoint | Parámetro opcional | Qué genera |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/mocks/users` | `?qty=10` (máx. 100) | Usuarios con roles válidos y contraseña encriptada |
| `GET` | `/api/mocks/drivers` | `?qty=5` (máx. 100) | Repartidores con rol `driver` y flag `isAvailable` |
| `GET` | `/api/mocks/orders` | `?qty=10` (máx. 100) | Pedidos con ítems, total calculado, estado y prioridad |
| `GET` | `/api/mocks/deliveries` | `?qty=10` (máx. 100) | Entregas con estado y prioridad válidos |

#### 2. Carga controlada de datos en MongoDB (Seeding)

- **Endpoint:** `POST /api/mocks/generateData`
- **Descripción:** Genera e inserta registros en MongoDB respetando el orden de dependencias (`users` y `drivers` → `orders` asociados a usuarios reales → `deliveries` asociadas a pedidos y repartidores reales).
- **Body de ejemplo (`application/json`):**
  ```json
  {
    "users": 10,
    "drivers": 5,
    "orders": 15,
    "deliveries": 10
  }
  ```

**Validaciones**

Todos los valores deben ser enteros entre 0 y 100, con al menos una cantidad mayor a 0. Si se solicitan orders sin usuarios o deliveries sin pedidos en la base, el endpoint devuelve 400 con un mensaje descriptivo.

---

## Arquitectura: ¿Por qué separar `Service` y `Repository`?

La separación entre la capa de **Service** y la capa de **Repository** aplica el **Principio de Responsabilidad Única (SRP)** y desacopla las reglas de negocio de la tecnología de persistencia:

- **Repository (`src/repositories/`):** Es la única capa que conoce Mongoose y MongoDB. Su responsabilidad se limita estrictamente al acceso a datos (consultar, crear, actualizar y eliminar documentos), encapsulando detalles de persistencia como proyecciones por defecto (por ejemplo, `{ password: 0, __v: 0 }` para nunca exponer contraseñas), ordenamiento por `createdAt: -1` y el uso de `.lean()`. No contiene lógica de negocio.
- **Service (`src/services/`):** Concentra todas las reglas y validaciones de negocio (verificar campos obligatorios, impedir emails duplicados, validar roles contra `USER_ROLES`, calcular automáticamente el `status` de un producto según su `stock` y aplicar filtros de dominio). No recibe objetos de Express (`req`/`res`) ni depende de Mongoose.

### Beneficios de esta decisión
1. **Mantenibilidad y escalabilidad:** Cada capa tiene una única razón para cambiar.
2. **Desacoplamiento de la base de datos:** Si en el futuro se migra de MongoDB a otra base de datos o se incorpora una capa de caché (como Redis), solo se modifica `Repository` sin alterar la lógica de negocio.
3. **Testeabilidad:** Permite escribir tests unitarios sobre los servicios de forma aislada (mockeando el repositorio), sin necesidad de levantar un servidor Express ni conectarse a una base de datos real.