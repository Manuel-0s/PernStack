import swaggerJsdoc from "swagger-jsdoc";

const options = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "API Catálogo de Productos - PernStack",
      version: "1.0.0",
      description:
        "Documentación interactiva de los endpoints de autenticación y gestión de productos.",
    },
    servers: [
      {
        url: "http://localhost:3000",
        description: "Servidor local (Desarrollo)",
      },
      {
        url: "https://pernstack-flb7.onrender.com",
        description: "Servidor publicado en Render (Producción)",
      },
    ],
    components: {
      securitySchemes: {
        BearerAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT",
          description: "Ingresa el token obtenido en POST /api/auth/login",
        },
      },
      schemas: {
          RegisterInput: {
          type: "object",
          required: ["name", "email", "password"],
          properties: {
            name: { type: "string", minLength: 2, maxLength: 120, example: "Ana Pérez" },
            email: { type: "string", format: "email", maxLength: 255, example: "ana@example.com" },
            password: { type: "string", minLength: 6, maxLength: 100, example: "secure-password" },
          },
        },
        Product: {
          type: "object",
          properties: {
            id: { type: "integer", example: 1 },
            name: { type: "string", maxLength: 255, example: "Teclado Mecánico RGB" },
            price: { type: "string", example: "1299.99" },
            image: {
              type: "string",
              format: "uri",
              maxLength: 255,
              example: "https://images.unsplash.com/photo-1595225476474-87563907a212?w=500",
            },
            created_at: { type: "string", format: "date-time" },
          },
        },
        ProductInput: {
          type: "object",
          required: ["name", "price", "image"],
          properties: {
            name: { type: "string", minLength: 1, maxLength: 255, example: "Mouse Gamer" },
            price: { type: "number", minimum: 0.01, maximum: 99999999.99, example: 599.99 },
            image: {
              type: "string",
              format: "uri",
              maxLength: 255,
              example: "https://images.unsplash.com/photo-1527814050087-3793815479db?w=500",
            },
          },
        },
        LoginInput: {
          description: "Ingresa las credenciales de una cuenta registrada para obtener un token.",
          type: "object",
          required: ["email", "password"],
          properties: {
            email: { type: "string", format: "email" },
            password: { type: "string" },
          },
        },
        User: {
          type: "object",
          properties: {
            id: { type: "integer", example: 1 },
            name: { type: "string", example: "Administrador" },
            email: { type: "string", format: "email", example: "admin@catalogo.com" },
            role: { type: "string", enum: ["admin", "visitor"], example: "admin" },
          },
        },
        ErrorResponse: {
          type: "object",
          properties: {
            success: { type: "boolean", example: false },
            message: { type: "string", example: "Datos de producto inválidos" },
            errors: { type: "object", additionalProperties: true },
          },
        },
      },
    },
  },
  apis: ["./backend/routes/*.js"],
};

export const swaggerSpec = swaggerJsdoc(options);