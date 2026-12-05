import { prisma, Prisma } from "../config/prisma.js";
import { createProductDto, updateProductDto } from "../dtos/productDto.js";

// Un ID válido es un entero positivo que cabe en la columna SERIAL (int4).
// Cualquier otro valor (abc, -1, 99999999999) no puede existir en la tabla.
const parseId = (raw) => {
    if (!/^\d+$/.test(raw)) return null;
    const id = Number(raw);
    return id > 0 && id <= 2147483647 ? id : null;
};

const notFound = (res) =>
    res.status(404).json({ success: false, message: 'Producto no encontrado' });

const toJson = ({ createdAt, price, ...product }) => ({
    ...product,
    price: price.toFixed(2),
    created_at: createdAt,
});

const handleError = (res, error) => {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") {
        return notFound(res);
    }
    console.log("Error in products:", error);
    return res.status(500).json({ success: false, error: "Internal Server Error" });
};

const invalidData = (res, error) =>
    res.status(400).json({
        success: false,
        message: "Datos de producto inválidos",
        errors: error.flatten().fieldErrors,
});

export const getAllProducts = async (req, res) => {
    try {
        const products = await prisma.product.findMany({ orderBy: { createdAt: "desc" } });
        res.status(200).json({ success: true, data: products.map(toJson) });
    } catch (error) {
        handleError(res, error);
    }
};

export const getProduct = async (req, res) => {
    const id = parseId(req.params.id);
    if (id === null) return notFound(res);

    try {
        const product = await prisma.product.findUnique({ where: { id } });
        if (!product) return notFound(res);
        res.status(200).json({ success: true, data: toJson(product) });
    } catch (error) {
        handleError(res, error);
    }
};

export const createProduct = async (req, res) => {
    const parsed = createProductDto.safeParse(req.body);
    if (!parsed.success) return invalidData(res, parsed.error);

    try {
        const product = await prisma.product.create({ data: parsed.data });
        res.status(201).json({ success: true, data: toJson(product) });
    } catch (error) {
        handleError(res, error);
    }
};


export const updateProduct = async (req, res) => {
    const id = parseId(req.params.id);
    if (id === null) return notFound(res);

    const parsed = updateProductDto.safeParse(req.body);
    if (!parsed.success) return invalidData(res, parsed.error);

    try {
        const product = await prisma.product.update({ where: { id }, data: parsed.data });
        res.status(200).json({ success: true, data: toJson(product) });
    } catch (error) {
        handleError(res, error);
    }
};

export const deleteProduct = async (req, res) => {
    const id = parseId(req.params.id);
    if (id === null) return notFound(res);

    try {
        const product = await prisma.product.delete({ where: { id } });
        res.status(200).json({ success: true, data: toJson(product) });
    } catch (error) {
        handleError(res, error);
    }
};