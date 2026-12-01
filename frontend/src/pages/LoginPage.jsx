import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { LockIcon, MailIcon, LogInIcon } from "lucide-react";
import { useAuthStore } from "../store/useAuthStore";

function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const { login, loading } = useAuthStore();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    const ok = await login(email, password);
    if (ok) navigate("/");
  };

  return (
    <main className="max-w-md mx-auto px-4 py-12">
      <div className="card bg-base-100 shadow-xl">
        <div className="card-body">
          <h2 className="card-title text-2xl font-bold justify-center mb-4">
            Iniciar Sesión
          </h2>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="form-control">
              <label className="label">
                <span className="label-text font-medium">Correo electrónico</span>
              </label>
              <div className="relative">
                <MailIcon className="size-5 absolute left-3 top-3 text-base-content/50" />
                <input
                  type="email"
                  required
                  placeholder="admin@catalogo.com"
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
                  placeholder="••••••••"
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
                  <LogInIcon className="size-4 mr-2" />
                  Entrar
                </>
              )}
            </button>
          </form>

          <p className="text-center text-sm mt-4">
            ¿No tienes cuenta?{" "}
            <Link to="/register" className="link link-primary font-medium">
              Regístrate aquí
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}

export default LoginPage;
