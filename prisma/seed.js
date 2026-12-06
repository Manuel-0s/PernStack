import bcrypt from "bcryptjs";
import { prisma } from "../backend/config/prisma.js";

const users = [
    { name: "Administrador", email: "admin@catalogo.com", password: "Admin123!", role: "admin" },
    { name: "Visitante", email: "visitante@catalogo.com", password: "Visita123!", role: "visitor" },
];

for (const { password, ...user } of users) {
    await prisma.user.upsert({
        where: { email: user.email },
        update: {},
        create: { ...user, passwordHash: bcrypt.hashSync(password, 10) },
    });
}

console.log("Seed completado");
await prisma.$disconnect();