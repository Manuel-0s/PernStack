import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { sql } from "../config/db.js";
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
        const users = await sql`
            SELECT id, name, email, password_hash, role
            FROM users
            WHERE email = ${email}
        `;

        const user = users[0];
        if (!user || !bcrypt.compareSync(password, user.password_hash)) {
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
        const existing = await sql`
            SELECT id FROM users WHERE email = ${email}
        `;
        if (existing.length > 0) {
            return res.status(409).json({
                success: false,
                message: "El correo ya está registrado",
            });
        }

        const passwordHash = bcrypt.hashSync(password, 10);
        const created = await sql`
            INSERT INTO users (name, email, password_hash, role)
            VALUES (${name}, ${email}, ${passwordHash}, 'visitor')
            RETURNING id, name, email, role
        `;

        const user = created[0];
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
