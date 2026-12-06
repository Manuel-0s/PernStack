# Catalogo de productos PERN

Proyecto inicial para desarrollar un catalogo de productos con React, Express y PostgreSQL.

## Requisitos

- Node.js 20.19+, 22.12+ o 24 o superior.
- npm, incluido con Node.js.

Comprueba las versiones instaladas:

```powershell
node --version
npm --version
```

## Instalacion

Clona el repositorio y entra en la carpeta del proyecto:

```powershell
git clone <URL_DEL_REPOSITORIO>
cd PernStack
```

Instala las dependencias del backend y del frontend:

```powershell
npm install
npm install --prefix frontend
```

## Configuracion

Configura las variables en un archivo `.env` en la raíz del proyecto:

```env
DATABASE_URL="postgresql://<usuario>:<contraseña>@<host>/<base>?sslmode=require"
JWT_SECRET="<secreto-aleatorio>"
ARCJET_KEY="<clave-del-servidor>"
```

No agregues los valores reales al repositorio ni los compartas en capturas. `DATABASE_URL` debe apuntar a la base correspondiente al entorno; usa una base aislada para pruebas. Genera `JWT_SECRET` con:

```powershell
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

En Render configura esas mismas variables en el servicio, además de `NODE_ENV=production`. El archivo `.env` local no se copia automáticamente a Render.

## Persistencia con Prisma ORM

Prisma ORM 7 administra el acceso a PostgreSQL. `prisma/schema.prisma` define los modelos `Product` y `User`; `@@map` y `@map` los vinculan con las tablas y columnas existentes (`products`, `users`, `created_at` y `password_hash`). `backend/config/prisma.js` crea el cliente Prisma con el adaptador PostgreSQL y `DATABASE_URL`. Los controladores `backend/controllers/productController.js` y `backend/controllers/authController.js` usan Prisma Client en lugar de consultas directas.

`prisma.config.js` indica la ubicación del esquema, las migraciones y el script de datos semilla. `prisma/migrations/` es el historial versionado que se aplica a la base. `database/schema.sql` queda como referencia del esquema SQL anterior; para cambios nuevos usa el esquema Prisma y crea una migración.

Comandos habituales desde la raíz:

```powershell
npx prisma validate
npx prisma generate
npx prisma migrate status
```

Para crear una migración durante el desarrollo, usa una base de desarrollo aislada:

```powershell
npx prisma migrate dev --name descripcion_del_cambio
```

Revisa y versiona el SQL generado. En producción aplica migraciones revisadas con `npx prisma migrate deploy`; no uses `migrate dev`, `migrate reset` ni `db push` contra producción. Si adoptas Prisma Migrate sobre una base existente, primero verifica el historial y crea el baseline correspondiente.

## Ejecutar el frontend

Inicia cada proceso en una terminal desde la raíz:

Terminal 1, backend:

```powershell
npm run dev
```

Terminal 2, frontend:

```powershell
npm run dev --prefix frontend
```

Abre la dirección de Vite que muestre la terminal, normalmente:

```text
http://localhost:5173
```

## HU01: Consultar el catálogo

Como usuario del sistema,
quiero consultar el catálogo de productos,
para ver los productos disponibles y seleccionar uno para revisar sus detalles.

## Prueba del endpoint

### Caso 1: Consultar productos existentes

En Postman crea una solicitud con los siguientes datos:

| Campo  | Valor                                |
| ------ | ------------------------------------ |
| Método | `GET`                                |
| URL    | `http://localhost:3000/api/products` |
| Body   | No aplica                            |

Enviar la solicitud debe devolver el estado `200 OK`. La respuesta contiene un arreglo de productos dentro de `data`:

```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "name": "Teclado Mecánico RGB",
      "image": "https://images.unsplash.com/photo-1595225476474-87563907a212?w=500&auto=format&fit=crop&q=60",
      "price": "1299.99",
      "created_at": "2026-11-20T08:36:12.423Z"
    },
    {
      "id": 2,
      "name": "Monitor Gamer 27\"",
      "image": "https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=500&auto=format&fit=crop&q=60",
      "price": "4599.00",
      "created_at": "2026-11-20T08:36:12.423Z"
    }
  ]
}
```

**Resultado esperado:** El frontend solicita el endpoint al cargar `HomePage` y muestra cada elemento recibido mediante `ProductCard`.

Captura de la respuesta en Postman:

![Respuesta del endpoint con productos](docs/img-1.png)

Vista del catálogo en React:

![Catálogo con productos registrados](docs/img-2.png)

### Caso 2: Consultar un catálogo vacío

Cuando no existen registros en la tabla `products`. Se repite la solicitud `GET` a `http://localhost:3000/api/products`.

La API debe devolver `200 OK` con un arreglo vacío:

```json
{
  "success": true,
  "data": []
}
```

**Resultado esperado:** No se genera un error HTTP. El frontend muestra un estado vacío indicando que no existen productos registrados.

Captura de la respuesta en Postman:

![Respuesta del endpoint sin productos](docs/img-3.png)

Vista vacía en React:

![Catálogo sin productos registrados](docs/img-4.png)

### Flujo principal

1. El usuario abre la aplicación en `http://localhost:5173`.
2. React renderiza `Navbar` y `HomePage`.
3. `HomePage` ejecuta `fetchProducts()` al cargar la página.
4. El store `useProductStore` envía una petición `GET` a `http://localhost:3000/api/products`.
5. Express recibe la petición en `/api/products`.
6. `productRoutes` dirige la petición al controlador `getAllProducts`.
7. `getAllProducts` consulta PostgreSQL y obtiene todos los productos ordenados por fecha de creación.
8. El backend responde con un JSON:

```json
{
  "success": true,
  "data": []
}
```

9. `useProductStore` guarda los productos recibidos en su estado.
10. `HomePage` muestra los productos mediante componentes `ProductCard`.

### Flujo alternativo

- Si la carga está en progreso, `HomePage` muestra el indicador de carga.
- Si el backend o la base de datos responde con un error, se muestra un mensaje de error en la interfaz.
- Si no existe ninguna respuesta exitosa, se mantiene una lista de productos vacía.
- Si el usuario actualiza la página, puede pulsar el botón de refrescar para repetir la consulta.

## Avance del tablero

Estado del tablero en GitHub Projects tras liberar **HU01** (`#8`, PR `#13`, etiqueta `u4-j1`):

![Avance del tablero - HU01 Liberada](docs/tablero-hu01.png)

## HU02: Registrar un producto

Como responsable del catálogo, quiero registrar un producto para que aparezca en la lista.

### Dependencias agregadas

- **Validación (DTO):** `zod`
- **Pruebas automatizadas:** `jest`, `supertest`, `cross-env` (`devDependencies`)
  - Aunque `cross-env` no aparece en la tabla base de la práctica, se incluye como apoyo en desarrollo para definir `NODE_ENV=test` en el script `npm test` de forma compatible entre Windows (PowerShell/CMD), macOS y Linux.

```powershell
npm install zod
npm install -D jest supertest cross-env
```

### Validación con DTO y Zod

- Se definió `createProductDto` en `backend/dtos/productDto.js` para validar:
  - `name`: cadena sin espacios y no vacía (`trim().min(1)`).
  - `price`: número positivo (`coerce.number().positive()`).
  - `image`: URL válida (`trim().url()`).

```javascript
export const createProductDto = z.object({
  name: z
    .string({ required_error: "El nombre es obligatorio" })
    .trim()
    .min(1, "El nombre no puede estar vacío"),
  price: z.coerce
    .number({ invalid_type_error: "El precio debe ser numérico" })
    .positive("El precio debe ser un número positivo"),
  image: z
    .string({ required_error: "La imagen es obligatoria" })
    .trim()
    .url("La imagen debe ser una URL válida"),
});
```

- El controlador `createProduct` en `backend/controllers/productController.js` valida `req.body` con `safeParse`:
  - Si la validación falla, responde **`400 Bad Request`** sin insertar en PostgreSQL.
  - Si es válida, crea el producto mediante Prisma Client y responde **`201 Created`**.

```javascript
const parsed = createProductDto.safeParse(req.body);

if (!parsed.success) {
  return res.status(400).json({
    success: false,
    message: "Datos de producto inválidos",
    errors: parsed.error.flatten().fieldErrors,
  });
}
```

### Pruebas automatizadas con Jest y Supertest

- **Jest** ejecuta la suite de pruebas y evalúa las aserciones (`describe`, `it`, `expect`).
- **Supertest** envía peticiones HTTP simuladas directamente contra la instancia `app` de Express en memoria, sin levantar el servidor en un puerto.
- Las pruebas acceden a PostgreSQL y algunas crean y eliminan registros. Antes de ejecutarlas, configura `DATABASE_URL` para una base de pruebas aislada con las migraciones aplicadas; no uses la base de producción.

1. Se exportó `app` en `backend/server.js` y se condicionó `app.listen()` a `process.env.NODE_ENV !== 'test'`.
2. Se agregó el script `"test"` en `package.json`:

```json
"test": "cross-env NODE_ENV=test node --experimental-vm-modules node_modules/jest/bin/jest.js"
```

3. Se crearon las pruebas en `backend/tests/products.test.js` validando ambos casos con `expect(...).toMatchObject(...)` e incluyendo `afterAll` para eliminar el registro de prueba de Neon al finalizar:

```javascript
import request from "supertest";
import app from "../server.js";

describe("POST /api/products", () => {
  it("debe responder 201 al registrar un producto válido", async () => {
    const res = await request(app).post("/api/products").send({
      name: "Mouse Gamer Test",
      price: 599.99,
      image:
        "https://images.unsplash.com/photo-1527814050087-3793815479db?w=500",
    });

    expect({ status: res.statusCode, body: res.body }).toMatchObject({
      status: 201,
      body: {
        success: true,
        data: { id: expect.any(Number), name: "Mouse Gamer Test" },
      },
    });
  });

  it("debe responder 400 cuando el precio es inválido y no crear registro", async () => {
    const res = await request(app).post("/api/products").send({
      name: "Producto Inválido",
      price: -50,
      image:
        "https://images.unsplash.com/photo-1527814050087-3793815479db?w=500",
    });

    expect({ status: res.statusCode, body: res.body }).toMatchObject({
      status: 400,
      body: {
        success: false,
        errors: { price: expect.any(Array) },
      },
    });
  });
});
```

```powershell
npm test
```

Captura de las pruebas automatizadas con Jest y Supertest:

![Pruebas automatizadas con Jest y Supertest](docs/img-5.png)

### Formulario y modal de alta en React

1. En `frontend/src/store/useProductStore.js` se agregó `formData`, `setFormData`, `resetForm` y `addProduct` para enviar la petición `POST /api/products`, recargar el catálogo y mostrar notificaciones con `react-hot-toast`:

```javascript
addProduct: async (e) => {
    e.preventDefault();
    set({ loading: true });

    try {
        const { formData } = get();
        await axios.post(`${BASE_URL}/api/products`, formData);
        await get().fetchProducts();
        get().resetForm();
        toast.success('Product added successfully');
        document.getElementById('add_product_modal')?.close();
    } catch (err) {
        const message = err.response?.data?.message || 'Something went wrong';
        toast.error(message);
    } finally {
        set({ loading: false });
    }
},
```

2. Se creó el componente `frontend/src/components/AddProductModal.jsx` con el diálogo modal de DaisyUI (`id="add_product_modal"`) y los campos `name`, `price` e `image`:

```jsx
<dialog id="add_product_modal" className="modal">
  <div className="modal-box">
    <h3 className="font-bold text-xl mb-8">Add New Product</h3>
    <form onSubmit={addProduct} className="space-y-6">
      {/* Inputs controlados con formData y setFormData */}
      <button
        type="submit"
        className="btn btn-primary"
        disabled={
          !formData.name || !formData.price || !formData.image || loading
        }
      >
        Add Product
      </button>
    </form>
  </div>
</dialog>
```

3. En `frontend/src/pages/HomePage.jsx` se conectó el botón **Add Product** a `showModal()` y se renderizó `<AddProductModal />`:

```jsx
<button
  className='btn btn-primary'
  onClick={() => document.getElementById('add_product_modal').showModal()}
>
  <PlusCircleIcon className='size-5 mr-2'/>
  Add Product
</button>
<AddProductModal />
```

4. En `frontend/src/App.jsx` se agregó `<Toaster />` para mostrar las alertas visuales de éxito o error:

```jsx
<Routes>
  <Route path="/" element={<HomePage />} />
  <Route path="/product/:id" element={<ProductPage />} />
</Routes>
<Toaster />
```

Captura del modal de alta con los datos del producto:

![Modal de alta de producto](docs/img-6.png)

Captura del catálogo actualizado tras registrar el producto:

![Catálogo actualizado con el nuevo producto](docs/img-7.png)

### Prueba de validación (`400 Bad Request`) con REST Client

Para probar el endpoint `POST /api/products` con un precio inválido sin crear registros en PostgreSQL, se utilizó la extensión **REST Client** (`humao.rest-client`) en VS Code enviando un precio negativo (`-50`):

```http
POST http://localhost:3000/api/products
Content-Type: application/json

{
  "name": "Producto Inválido",
  "price": -50,
  "image": "https://images.unsplash.com/photo-1527814050087-3793815479db?w=500"
}
```

Captura de la respuesta `400 Bad Request` devuelta por Zod:

![Validación 400 Bad Request con REST Client](docs/img-8.png)

## HU03: Editar un producto

Como responsable del catálogo, quiero cambiar los datos de un producto para mantener la información vigente.

**Criterios de aceptación**

- Una edición válida responde `200` y el cambio persiste al recargar.
- Un ID inexistente recibe `404`.
- Si falla la edición, la vista muestra el error y conserva el último dato confirmado en el catálogo.

### Backend

- `PUT /api/products/:id` valida el cuerpo con `updateProductDto` (los mismos campos que el alta) y responde:
  - `200` con el producto actualizado.
  - `400` si los datos son inválidos; no se modifica ningún registro.
  - `404` si el producto no existe.
- `GET /api/products/:id` ahora responde `404` cuando el producto no existe (antes devolvía `200` con `data` vacío). La pantalla de edición lo usa para cargar el producto.
- Un ID que no puede existir (`abc`, `-1`, `0`, `99999999999`) también responde `404` en lugar de `500`, porque se valida antes de consultar PostgreSQL.
- `backend/dtos/productDto.js` se ajustó a Zod 4 (los mensajes en español usan `error`) y agrega límites que coinciden con la tabla: nombre y URL de máximo 255 caracteres, precio máximo `99999999.99` con 2 decimales y URL con `http://` o `https://`.

### Frontend

- La ruta `/product/:id` (botón de editar de cada tarjeta) abre `ProductPage`, que muestra a la izquierda el **último dato guardado** y a la derecha el formulario de edición.
- `useProductStore` agrega `fetchProduct` y `updateProduct`. El catálogo (`products`) y `currentProduct` solo se actualizan cuando el backend confirma el cambio.
- Si el guardado falla (validación, ID inexistente o servidor caído), la vista muestra el mensaje de error, el dato guardado y el catálogo no cambian, y lo escrito queda en el formulario para corregirlo. El botón **Restore** vuelve al dato confirmado.
- Si el guardado es exitoso, se muestra una notificación y se regresa al catálogo, que ya trae el dato actualizado desde la base.

### Pruebas automatizadas

`backend/tests/products.update.test.js` cubre: edición `200` con persistencia al consultar de nuevo, `404` con ID inexistente y con IDs inválidos (sin `500`), `400` con precio inválido verificando que el dato anterior no cambia, y `404` en `GET /api/products/:id`.

```powershell
npm test
```

Captura de las pruebas automatizadas:

![Pruebas automatizadas pasando](docs/img-14.png)

### Pruebas manuales (evidencia)

**Caso 1: edición válida desde React.** En el catálogo se pulsa el botón de editar de un producto, se cambia el nombre o el precio y se pulsa **Save changes**. El catálogo muestra el cambio y, al recargar con `F5`, persiste.

Pantalla de edición con los cambios antes de guardar:

![Pantalla de edición con cambios antes de guardar](docs/img-9.png)

Catálogo con el cambio persistido tras recargar:

![Catálogo con el cambio persistido tras recargar](docs/img-10.png)

**Caso 2: ID inexistente.** Con REST Client (VS Code), `PUT http://localhost:3000/api/products/9999` con un cuerpo válido responde `404` con el mensaje "Producto no encontrado". En React, abrir `http://localhost:5173/product/9999` muestra el mismo mensaje.

Respuesta `404` en REST Client:

![404 al editar un ID inexistente](docs/img-11.png)

Vista de React con "Producto no encontrado":

![Vista de React con Producto no encontrado](docs/img-12.png)

**Caso 3: falla la edición.** Con la pantalla de edición abierta se escribió un precio de `100000000` (supera el máximo permitido) y se pulsó **Save changes**. La vista muestra la alerta "Datos de producto inválidos: El precio es demasiado alto", la tarjeta "Last saved data" conserva el nombre y el precio originales, y lo escrito queda en el formulario para corregirlo. El catálogo no cambia.

![Error al editar con el último dato guardado intacto](docs/img-13.png)

## HU04: Eliminar un producto

Como responsable del catálogo, quiero eliminar un producto para retirar los artículos que ya no están disponibles.

**Criterios de aceptación**

- Si se cancela el diálogo de confirmación, el producto permanece en el catálogo y no se envía la solicitud.
- Si se confirma la eliminación, la API responde `200` y el producto desaparece del catálogo, incluso después de recargar la página.
- Si el ID no existe, la API responde `404`.
- Si la solicitud de eliminación falla, el producto permanece en el estado del catálogo y se muestra una notificación de error.

### Backend

- `DELETE /api/products/:id` elimina el producto y responde `200` con el producto eliminado en `data`.
- Si no existe un producto con ese ID, responde `404`.

### Frontend

- Cada tarjeta del catálogo tiene un botón de eliminar que abre un diálogo de confirmación con el estilo del tema activo de DaisyUI.
- Si el usuario cancela, no se envía la solicitud y el producto permanece en la lista.

![Diálogo de confirmación para eliminar un producto](docs/img-15.png)

- Si ocurre un error, el producto no se quita del estado del catálogo y se muestra una notificación de error.

![Notificación de error al intentar eliminar un producto](docs/img-16.png)

- Si confirma, `useProductStore.deleteProduct` envía la solicitud `DELETE`; si tiene éxito, quita el producto del catálogo y muestra una notificación de confirmación.

![Eliminación exitosa del producto](docs/img-17.png)

### Pruebas automatizadas

`backend/tests/products.delete.test.js` crea un producto de prueba, verifica que `DELETE /api/products/:id` responda `200` y comprueba que una consulta posterior responda `404`.

```powershell
npm test -- --runInBand backend/tests/products.delete.test.js
```

![Prueba automatizada de eliminación completada](docs/img-18.png)

### Prueba manual

**Comprobar la eliminación en la API:** en Postman, se envia `DELETE http://localhost:3000/api/products/41`. La respuesta es `200` e incluye el producto eliminado en `data`.

![Respuesta 200 al eliminar un producto en Postman](docs/img-19.png)

Después, se envia `GET http://localhost:3000/api/products/41`. La respuesta es `404`, porque el producto ya no existe.

![Respuesta 404 al consultar el producto eliminado](docs/img-20.png)

## HU05: Usar el catálogo publicado

Para publicar el catálogo como una sola aplicación, el servidor debe poder compilar el frontend y luego servirlo junto con la API. En desarrollo, Vite sirve el frontend por separado; en producción, Express entrega los archivos compilados desde el mismo origen que la API.

### Comandos de compilación y arranque

En el `package.json` de la raíz se agregaron los scripts:

```json
{
  "build": "npm install && npm install --prefix frontend && npm run build --prefix frontend",
  "start": "node backend/server.js"
}
```

`npm run build` instala las dependencias de la raíz y del frontend y ejecuta Vite, que genera los archivos en `frontend/dist`. `npm start` inicia Express. En Render, ejecuta ambos comandos desde la raíz: `npm run build` como comando de compilación y `npm start` como comando de inicio.

Configura `NODE_ENV=production`, `DATABASE_URL`, `JWT_SECRET` y `ARCJET_KEY` en las variables de entorno del servicio; no guardes sus valores en el repositorio. Antes de aplicar migraciones a una base existente, confirma su estado y haz una copia de seguridad. Una vez verificada la migración inicial, aplica las migraciones de producción con `npx prisma migrate deploy`; no uses `migrate dev` en producción.

### Servir el frontend desde Express

Se agregó `path` y se define la ruta base del proceso:

```js
const __dirname = path.resolve();
```

Al iniciar el servidor desde la carpeta raíz, esta ruta permite localizar `frontend/dist`. El siguiente bloque se activa únicamente cuando `NODE_ENV` vale `production`:

```js
if (process.env.NODE_ENV === "production") {
  app.use(express.static(path.join(__dirname, "/frontend/dist")));

  app.get("/{*splat}", (req, res) => {
    res.sendFile(path.resolve(__dirname, "frontend", "dist", "index.html"));
  });
}
```

`express.static` entrega los recursos compilados, como JavaScript, CSS e imágenes. La ruta comodín devuelve `index.html` para las demás rutas del sitio. Esto es necesario porque React Router resuelve rutas como `/product/123` en el navegador: al abrirlas directamente o recargar la página, Express debe devolver la aplicación React en lugar de responder `404`. Las rutas de la API se registran antes de este fallback para que sigan respondiendo desde `/api/products`.

En producción, `useProductStore` usa una URL base vacía para sus solicitudes, de modo que llama a `/api/products` en el mismo origen. Por eso no se necesita configurar una URL local ni desplegar el frontend en un servicio separado.

### Evidencia del despliegue en Render

Las capturas se presentan en orden cronológico, desde la configuración inicial hasta el servicio publicado:

1. **Configuración del servicio:** selección del repositorio y rama, con los comandos de build y arranque.

   ![Configuración del servicio web de PernStack en Render](docs/hu05-render-01-configuracion-servicio.png)

2. **Variables de entorno:** configuración de puerto, credenciales de PostgreSQL/Neon y clave de Arcjet.

   ![Variables de entorno configuradas para el servicio](docs/hu05-render-02-variables-entorno.png)

3. **Primer despliegue y revisión de logs:** Render reporta el despliegue iniciado.

   ![Estado y logs del primer despliegue en Render](docs/hu05-render-03-logs-primer-despliegue.png)

4. **Servicio publicado:** panel del servicio PernStack en estado `Live` y con su URL pública asignada: [pernstack-flb7.onrender.com](https://pernstack-flb7.onrender.com).

   ![Servicio PernStack publicado y activo en Render](docs/hu05-render-04-servicio-publicado.png)

## INV01: Diseñar el acceso por roles

Propuesta e implementación de inicio de sesión, autenticación con JWT y matriz de permisos por rol (**Visitante** solo consulta; **Administrador** crea, edita y elimina).

### Dependencias de autenticación y hash

- **`bcryptjs`**: encripta y verifica contraseñas de usuarios sin guardarlas directamente.
- **`jsonwebtoken`**: genera y valida tokens JWT para identificar la sesión y el rol del usuario en cada petición.

```powershell
npm install bcryptjs jsonwebtoken
```

### Modelo `User` y usuarios de prueba

El modelo `User` está definido en `prisma/schema.prisma`; `passwordHash` se guarda en la columna `password_hash`. Los usuarios demo se crean explícitamente con `npx prisma db seed` usando `prisma/seed.js`; el servidor no crea tablas ni siembra usuarios al arrancar.

**No ejecutes el seed en producción:** contiene credenciales fijas para uso local y de demostración.

| Rol       | Correo                   | Contraseña   | Permisos                        |
| :-------- | :----------------------- | :----------- | :------------------------------ |
| `admin`   | `admin@catalogo.com`     | `Admin123!`  | Consulta, crea, edita y elimina |
| `visitor` | `visitante@catalogo.com` | `Visita123!` | Solo consulta (`GET`)           |

### Rutas de autenticación y middlewares en Express

Se implementó el flujo de autenticación en `/api/auth` (`backend/routes/authRoutes.js`, `backend/controllers/authController.js`, `backend/dtos/authDto.js`) y la verificación de identidad y rol en `backend/middleware/authMiddleware.js`:

- **`requireAuth`**: verifica el header `Authorization: Bearer <token>` mediante `jsonwebtoken`. Si falta o es inválido, responde **`401 Unauthorized`**.
- **`requireRole(...roles)`**: comprueba que `req.user.role` pertenezca a los roles permitidos. Si el usuario está autenticado pero no tiene permiso, responde **`403 Forbidden`**.

```javascript
router.get("/", getAllProducts);
router.get("/:id", getProduct);
router.post("/", requireAuth, requireRole("admin"), createProduct);
router.put("/:id", requireAuth, requireRole("admin"), updateProduct);
router.delete("/:id", requireAuth, requireRole("admin"), deleteProduct);
```

#### Matriz de permisos

| Endpoint                                      | Sin sesión | Rol `visitor` | Rol `admin` |
| :-------------------------------------------- | :--------: | :-----------: | :---------: |
| `GET /api/products` / `GET /api/products/:id` |   `200`    |     `200`     |    `200`    |
| `POST /api/products`                          |   `401`    |     `403`     |    `201`    |
| `PUT /api/products/:id`                       |   `401`    |     `403`     |    `200`    |
| `DELETE /api/products/:id`                    |   `401`    |     `403`     |    `200`    |

### Pruebas automatizadas de autorización (`401`, `403` y `201`)

En `backend/tests/auth.test.js` se validaron los tres escenarios exigidos por **INV01** (y se actualizaron las suites CRUD para autenticarse como `admin`, limpiando en `afterAll` cualquier registro creado):

1. **Sin sesión (`401 Unauthorized`):** `POST /api/products` sin header `Authorization`.
2. **Autenticado sin permiso (`403 Forbidden`):** `POST /api/products` con token de rol `visitor`.
3. **Administrador autorizado (`201 Created`):** `POST /api/products` con token de rol `admin`.

```javascript
it("debe responder 401 si se intenta crear un producto sin sesión", async () => {
  const res = await request(app).post("/api/products").send(VALID_PRODUCT);
  expect({ status: res.statusCode, success: res.body.success }).toEqual({
    status: 401,
    success: false,
  });
});

it("debe responder 403 si un usuario con rol visitor intenta crear un producto", async () => {
  const res = await request(app)
    .post("/api/products")
    .set("Authorization", `Bearer ${visitorToken}`)
    .send(VALID_PRODUCT);
  expect({ status: res.statusCode, success: res.body.success }).toEqual({
    status: 403,
    success: false,
  });
});

it("debe responder 201 si un administrador autorizado crea un producto", async () => {
  const res = await request(app)
    .post("/api/products")
    .set("Authorization", `Bearer ${adminToken}`)
    .send(VALID_PRODUCT);
  expect({ status: res.statusCode, body: res.body }).toMatchObject({
    status: 201,
    body: { success: true, data: { id: expect.any(Number) } },
  });
});
```

Captura de las 4 suites de pruebas pasando (`14/14` tests):

![Pruebas de autenticación y CRUD pasando](docs/img-21.png)

### Interfaz de login y control de acceso en React

- **`frontend/src/store/useAuthStore.js`**: gestiona `login`, `logout`, persistencia en `localStorage` y el header `Authorization: Bearer <token>` en Axios:

```javascript
const { token, user } = res.data;
localStorage.setItem("token", token);
localStorage.setItem("user", JSON.stringify(user));
axios.defaults.headers.common["Authorization"] = `Bearer ${token}`;
```

- **`frontend/src/pages/LoginPage.jsx`**: vista `/login` con formulario de correo/contraseña y accesos de prueba para `admin` y `visitor`.
- **`frontend/src/components/Navbar.jsx`**, **`HomePage.jsx`** y **`ProductCard.jsx`**: muestran el rol activo y ocultan los botones de **Add Product**, **Editar** y **Eliminar** cuando el usuario no es `admin`:

```jsx
const { user } = useAuthStore();
const isAdmin = user?.role === "admin";
```

- **Referencias aplicadas:**
  - _OWASP Authentication Cheat Sheet_ (hash con `bcryptjs`, mensajes genéricos en `401`, separación entre autenticación `401` y autorización `403`).
  - _Proyecto PERN de Fazt_ (flujo JWT entre Express y React).

Pantalla de inicio de sesión (`/login`) con el formulario de credenciales y accesos rápidos para probar `Admin` y `Visitante`:

![Pantalla de inicio de sesión](docs/img-22.png)

Vista pública sin sesión iniciada: se muestran únicamente las tarjetas del catálogo sin los botones de **Add Product**, **Editar** ni **Eliminar**:

![Vista de visitante solo lectura](docs/img-23.png)

Sesión iniciada como `visitor` (badge `VISITOR` en la barra superior): el usuario autenticado mantiene acceso únicamente de consulta, sin botones para crear, editar o eliminar productos:

![Sesión iniciada como visitor](docs/img-24.png)

Sesión iniciada como `admin` (badge `ADMIN` en la barra superior): se habilitan el botón **Add Product** y las acciones de **Editar** y **Eliminar** en cada tarjeta:

![Sesión iniciada como admin](docs/img-25.png)

### Sincronización con `main` y resolución de conflicto (`backend/server.js`)

Al actualizar la rama `inv01-diseñar-el-acceso-por-roles` con `origin/main` (tras integrarse el PR `#18` de **HU05**), se produjo un conflicto de fusión en `backend/server.js`:

- **Causa:** ambas ramas modificaron la misma línea de importaciones al inicio del archivo (`import bcrypt from 'bcryptjs';` en `INV01` vs. `import path from 'path';` en `HU05`).
- **Solución:** se conservaron ambos `import` (`bcrypt` para el hash de usuarios y `path` para servir `frontend/dist` en producción) y se mantuvieron las rutas `/api/products` y `/api/auth` debajo del middleware de Arcjet.

## MEJORA01: Registro público de usuarios

Para robustecer el sistema en producción, se habilitó el registro público de usuarios con rol `visitor` por defecto.

### Backend (`POST /api/auth/register`)

- Se agregó `registerDto` en `backend/dtos/authDto.js` validando `name`, `email` (normalizado a minúsculas) y `password` (mínimo 6 caracteres).
- En `backend/controllers/authController.js`, `register` verifica si el correo ya existe (`409 Conflict`), hashea la contraseña con `bcryptjs`, inserta el usuario asignando siempre `role = 'visitor'` (evitando escalamiento de privilegios) y responde `201 Created` con su token JWT.

### Frontend (`/register` y limpieza de `/login`)

- Se agregó `register(name, email, password)` en `frontend/src/store/useAuthStore.js`.
- Se creó `frontend/src/pages/RegisterPage.jsx` (`/register`) y se eliminaron los botones de cuentas demo en `frontend/src/pages/LoginPage.jsx`, dejando un enlace directo hacia `/register`.

### Pruebas automatizadas (`backend/tests/auth.test.js`)

En un bloque `describe("Registro público de usuarios (MEJORA01)")` independiente (con su propio `afterAll` para eliminar el usuario de prueba en Neon):

- `POST /api/auth/register` válido → **`201 Created`** con `role: "visitor"`.
- `POST /api/auth/register` con correo duplicado → **`409 Conflict`**.

Pantalla `/login` con enlace a `/register`:

![Login con enlace a registro](docs/img-26.png)

Pantalla de registro público (`/register`):

![Pantalla de registro público](docs/img-27.png)

Notificación de cuenta creada con rol `VISITOR` asignado por defecto:

![Cuenta creada correctamente como visitor](docs/img-28.png)


## Pruebas manuales de la API con Swagger

Se inicia el backend con `npm run dev` y se abre `http://localhost:3000/api-docs`. En `POST /api/auth/login`, se ingresa las credenciales de la cuenta con permisos de administrador para obtener un token JWT. Para las rutas protegidas, se pulsa **Authorize** y se pega el token; Swagger UI lo agrega automáticamente.

Las capturas siguientes muestran las solicitudes y sus respuestas. Las pruebas que crean, modifican o eliminan datos deben ejecutarse contra una base local o de pruebas, nunca contra producción. Los tokens y contraseñas visibles en las capturas se ocultaron.

### Vista general

![Vista general de Swagger con las rutas documentadas](docs/api-swagger-01-overview.png)

### Consultas de productos

#### Listar productos — `GET /api/products` (`200 OK`)

![Respuesta al listar productos](docs/api-swagger-02-products-list.png)

#### Consultar un producto — `GET /api/products/{id}` (`200 OK`)

![Respuesta al consultar un producto por ID](docs/api-swagger-03-product-detail.png)

### Autenticación

#### Registrar una cuenta visitante — `POST /api/auth/register` (`201 Created`)

![Registro de una cuenta visitante](docs/api-swagger-04-register.png)

#### Iniciar sesión — `POST /api/auth/login` (`200 OK`)

![Inicio de sesión y respuesta con el token oculto](docs/api-swagger-05-login.png)

#### Consultar el perfil autenticado — `GET /api/auth/me` (`200 OK`)

![Consulta del perfil usando el token JWT](docs/api-swagger-06-auth-me.png)

### Operaciones de administrador

#### Crear un producto — `POST /api/products` (`201 Created`)

![Creación de un producto con token oculto](docs/api-swagger-07-product-create.png)

#### Actualizar un producto — `PUT /api/products/{id}` (`200 OK`)

![Actualización de un producto](docs/api-swagger-08-product-update.png)

#### Eliminar un producto — `DELETE /api/products/{id}` (`200 OK`)

![Eliminación de un producto](docs/api-swagger-09-product-delete.png)

### Control de permisos

Una cuenta con rol `visitor` no puede realizar operaciones reservadas al administrador; la API responde `403 Forbidden`.

![Acceso denegado a un visitante al intentar crear un producto](docs/api-swagger-10-permissions.png)