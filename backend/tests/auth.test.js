import request from "supertest";
import jwt from "jsonwebtoken";
import app from "../server.js";
import { sql } from "../config/db.js";

const JWT_SECRET = process.env.JWT_SECRET || "pernstack_dev_secret";

describe("Autenticación y control de acceso por roles (INV01)", () => {
    let createdProductId = null;

    const visitorToken = jwt.sign(
        { id: 2, name: "Visitante", email: "visitante@catalogo.com", role: "visitor" },
        JWT_SECRET,
        { expiresIn: "1h" }
    );

    const adminToken = jwt.sign(
        { id: 1, name: "Administrador", email: "admin@catalogo.com", role: "admin" },
        JWT_SECRET,
        { expiresIn: "1h" }
    );

    afterAll(async () => {
        if (createdProductId) {
            await sql`DELETE FROM products WHERE id = ${createdProductId}`;
        }
    });

    it("debe responder 401 si se intenta crear un producto sin sesión", async () => {
        const res = await request(app)
            .post("/api/products")
            .send({
                name: "Sin Sesión",
                price: 100,
                image: "https://images.unsplash.com/photo-1527814050087-3793815479db?w=500",
            });

        expect({ status: res.statusCode, success: res.body.success }).toEqual({
            status: 401,
            success: false,
        });
    });

    it("debe responder 403 si un usuario con rol visitor intenta crear un producto", async () => {
        const res = await request(app)
            .post("/api/products")
            .set("Authorization", `Bearer ${visitorToken}`)
            .send({
                name: "Visitante Sin Permiso",
                price: 100,
                image: "https://images.unsplash.com/photo-1527814050087-3793815479db?w=500",
            });

        expect({ status: res.statusCode, success: res.body.success }).toEqual({
            status: 403,
            success: false,
        });
    });

    it("debe responder 201 si un administrador autorizado crea un producto", async () => {
        const res = await request(app)
            .post("/api/products")
            .set("Authorization", `Bearer ${adminToken}`)
            .send({
                name: "Producto Admin Test",
                price: 350,
                image: "https://images.unsplash.com/photo-1527814050087-3793815479db?w=500",
            });

        createdProductId = res.body?.data?.id ?? null;

        expect({ status: res.statusCode, body: res.body }).toMatchObject({
            status: 201,
            body: {
                success: true,
                data: {
                    id: expect.any(Number),
                    name: "Producto Admin Test",
                },
            },
        });
    });
});
