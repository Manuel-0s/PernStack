import { z } from "zod";

export const loginDto = z.object({
    email: z.string({ required_error: "El correo es obligatorio" })
        .trim()
        .email("El correo no tiene un formato válido"),
    password: z.string({ required_error: "La contraseña es obligatoria" })
        .min(1, "La contraseña no puede estar vacía"),
});

export const registerDto = z.object({
    name: z.string({ required_error: "El nombre es obligatorio" })
        .trim()
        .min(2, "El nombre debe tener al menos 2 caracteres")
        .max(120, "El nombre no puede superar 120 caracteres"),
    email: z.string({ required_error: "El correo es obligatorio" })
        .trim()
        .toLowerCase()
        .email("El correo no tiene un formato válido")
        .max(255, "El correo no puede superar 255 caracteres"),
    password: z.string({ required_error: "La contraseña es obligatoria" })
        .min(6, "La contraseña debe tener al menos 6 caracteres")
        .max(100, "La contraseña no puede superar 100 caracteres"),
});
