import request from "supertest";
import jwt from "jsonwebtoken";
import app from "../server.js";
import { prisma } from "../config/prisma.js";

afterAll(async () => {
    await prisma.$disconnect();
});

const adminToken = jwt.sign(
    { id: 1, name: "Administrador", email: "admin@catalogo.com", role: "admin" },
    process.env.JWT_SECRET || "pernstack_dev_secret",
    { expiresIn: "1h" }
);

describe("DELETE /api/products/:id", () => {
    let productId;

    beforeAll(async () => {
        const product = await prisma.product.create({
            data: {
                name: "Producto para prueba de borrado",
                image: "https://images.unsplash.com/photo-1527814050087-3793815479db?w=500",
                price: 100,
            },
        });
        productId = product.id;
    });

    afterAll(async () => {
        await prisma.product.deleteMany({ where: { id: productId } });
    });

    it("debe borrar el producto y responder 404 al consultarlo después", async () => {
        const res = await request(app)
            .delete(`/api/products/${productId}`)
            .set("Authorization", `Bearer ${adminToken}`);

        expect(res.statusCode).toBe(200);
        expect(res.body).toMatchObject({
            success: true,
            data: { id: productId, name: "Producto para prueba de borrado" },
        });

        const consulta = await request(app).get(`/api/products/${productId}`);
        expect(consulta.statusCode).toBe(404);
        expect(consulta.body.success).toBe(false);
    });
});
