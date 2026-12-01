import { create } from "zustand";
import axios from "axios";
import toast from "react-hot-toast";

const BASE_URL = import.meta.env.MODE === "development" ? 'http://localhost:3000' : '';

const storedToken = localStorage.getItem("token");
const storedUser = localStorage.getItem("user");

if (storedToken) {
    axios.defaults.headers.common["Authorization"] = `Bearer ${storedToken}`;
}

export const useAuthStore = create((set) => ({
    user: storedUser ? JSON.parse(storedUser) : null,
    token: storedToken || null,
    loading: false,

    login: async (email, password) => {
        set({ loading: true });
        try {
            const res = await axios.post(`${BASE_URL}/api/auth/login`, { email, password });
            const { token, user } = res.data;

            localStorage.setItem("token", token);
            localStorage.setItem("user", JSON.stringify(user));
            axios.defaults.headers.common["Authorization"] = `Bearer ${token}`;

            set({ user, token });
            toast.success(`Sesión iniciada como ${user.role}`);
            return true;
        } catch (err) {
            const message = err.response?.data?.message || "Error al iniciar sesión";
            toast.error(message);
            return false;
        } finally {
            set({ loading: false });
        }
    },

    logout: () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        delete axios.defaults.headers.common["Authorization"];
        set({ user: null, token: null });
        toast.success("Sesión cerrada");
    },

    register: async (name, email, password) => {
        set({ loading: true });
        try {
            const res = await axios.post(`${BASE_URL}/api/auth/register`, { name, email, password });
            const { token, user } = res.data;

            localStorage.setItem("token", token);
            localStorage.setItem("user", JSON.stringify(user));
            axios.defaults.headers.common["Authorization"] = `Bearer ${token}`;

            set({ user, token });
            toast.success("Cuenta creada correctamente");
            return true;
        } catch (err) {
            const message = err.response?.data?.message || "Error al registrar usuario";
            toast.error(message);
            return false;
        } finally {
            set({ loading: false });
        }
    },
}));
