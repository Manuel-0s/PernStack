import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { prisma, Prisma } from "../config/prisma.js";
import { loginDto, registerDto } from "../dtos/authDto.js";

const getJwtSecret = () => process.env.JWT_SECRET || "pernstack_dev_secret";

export const login = async (req, res) => {
    const parsed = loginDto.safeParse(req.body);
    if (!parsed.success) {
        return res.status(400).json({
            success: false,
            message: "Datos de inicio de sesión inválidos",
            errors: parsed.error.flatten().fieldErrors,
        });
    }

    const { email, password } = parsed.data;

    try {
        const user = await prisma.user.findUnique({ where: { email } });

        if (!user || !bcrypt.compareSync(password, user.passwordHash)) {
            return res.status(401).json({
                success: false,
                message: "Credenciales inválidas",
            });
        }

        const payload = {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role,
        };

        const token = jwt.sign(payload, getJwtSecret(), { expiresIn: "8h" });

        return res.status(200).json({
            success: true,
            token,
            user: payload,
        });
    } catch (error) {
        console.log("Error in login:", error);
        return res.status(500).json({ success: false, error: "Internal Server Error" });
    }
};

export const register = async (req, res) => {
    const parsed = registerDto.safeParse(req.body);
    if (!parsed.success) {
        return res.status(400).json({
            success: false,
            message: "Datos de registro inválidos",
            errors: parsed.error.flatten().fieldErrors,
        });
    }

    const { name, email, password } = parsed.data;

    try {
        const existing = await prisma.user.findUnique({ where: { email } });
        if (existing) {
            return res.status(409).json({
                success: false,
                message: "El correo ya está registrado",
            });
        }

        const passwordHash = bcrypt.hashSync(password, 10);
        const user = await prisma.user.create({
            data: { name, email, passwordHash, role: "visitor" },
            select: { id: true, name: true, email: true, role: true },
        });
        
        const token = jwt.sign(user, getJwtSecret(), { expiresIn: "8h" });

        return res.status(201).json({
            success: true,
            token,
            user,
        });
    } catch (error) {
        console.log("Error in register:", error);
        return res.status(500).json({ success: false, error: "Internal Server Error" });
    }
};

export const me = async (req, res) => {
    return res.status(200).json({
        success: true,
        user: req.user,
    });
};
