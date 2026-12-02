import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { LockIcon, MailIcon, UserIcon, UserPlusIcon } from "lucide-react";
import { useAuthStore } from "../store/useAuthStore";

function RegisterPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const { register, loading } = useAuthStore();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    const ok = await register(name, email, password);
    if (ok) navigate("/");
  };

  return (
    <main className="max-w-md mx-auto px-4 py-12">
      <div className="card bg-base-100 shadow-xl">
        <div className="card-body">
          <h2 className="card-title text-2xl font-bold justify-center mb-4">
            Crear Cuenta
          </h2>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="form-control">
              <label className="label">
                <span className="label-text font-medium">Nombre completo</span>
              </label>
              <div className="relative">
                <UserIcon className="size-5 absolute left-3 top-3 text-base-content/50" />
                <input
                  type="text"
                  required
                  minLength={2}
                  placeholder="Tu nombre"
                  className="input input-bordered w-full pl-10"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
            </div>

            <div className="form-control">
              <label className="label">
                <span className="label-text font-medium">Correo electrónico</span>
              </label>
              <div className="relative">
                <MailIcon className="size-5 absolute left-3 top-3 text-base-content/50" />
                <input
                  type="email"
                  required
                  placeholder="correo@ejemplo.com"
                  className="input input-bordered w-full pl-10"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            </div>

            <div className="form-control">
              <label className="label">
                <span className="label-text font-medium">Contraseña</span>
              </label>
              <div className="relative">
                <LockIcon className="size-5 absolute left-3 top-3 text-base-content/50" />
                <input
                  type="password"
                  required
                  minLength={6}
                  placeholder="Mínimo 6 caracteres"
                  className="input input-bordered w-full pl-10"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary w-full mt-2"
              disabled={loading}
            >
              {loading ? (
                <span className="loading loading-spinner loading-sm" />
              ) : (
                <>
                  <UserPlusIcon className="size-4 mr-2" />
                  Registrarme
                </>
              )}
            </button>
          </form>

          <p className="text-center text-sm mt-4">
            ¿Ya tienes cuenta?{" "}
            <Link to="/login" className="link link-primary font-medium">
              Inicia sesión aquí
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}

export default RegisterPage;
