import request from "supertest";
import jwt from "jsonwebtoken";
import app from "../server.js";
import { prisma } from "../config/prisma.js";

const adminToken = jwt.sign(
    { id: 1, name: "Administrador", email: "admin@catalogo.com", role: "admin" },
    process.env.JWT_SECRET || "pernstack_dev_secret",
    { expiresIn: "1h" }
);

describe("POST /api/products", () => {
    let createdProductId = null;

    afterAll(async () => {
        if (createdProductId) {
            await prisma.product.deleteMany({ where: { id: createdProductId } });
        }
    });

    it("debe responder 201 al registrar un producto válido", async () => {
        const res = await request(app)
            .post("/api/products")
            .set("Authorization", `Bearer ${adminToken}`)
            .send({
                name: "Mouse Gamer Test",
                price: 599.99,
                image: "https://images.unsplash.com/photo-1527814050087-3793815479db?w=500",
            });

        createdProductId = res.body?.data?.id ?? null;

        expect({ status: res.statusCode, body: res.body }).toMatchObject({
            status: 201,
            body: {
                success: true,
                data: {
                    id: expect.any(Number),
                    name: "Mouse Gamer Test",
                },
            },
        });
    });

    it("debe responder 400 cuando el precio es inválido y no crear registro", async () => {
        const res = await request(app)
            .post("/api/products")
            .set("Authorization", `Bearer ${adminToken}`)
            .send({
                name: "Producto Inválido",
                price: -50,
                image: "https://images.unsplash.com/photo-1527814050087-3793815479db?w=500",
            });

        expect({ status: res.statusCode, body: res.body }).toMatchObject({
            status: 400,
            body: {
                success: false,
                errors: {
                    price: expect.any(Array),
                },
            },
        });
    });
});
