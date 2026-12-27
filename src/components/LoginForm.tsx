import {
  type ChangeEvent,
  type JSX,
  type SyntheticEvent,
  useState,
} from "react";
import loginRequest from "../api/auth";
import type { LoginCredentials } from "../types/auth";
import { Spinner } from "./Spinner";

export const LoginForm = (): JSX.Element => {
  const [credentials, setCredentials] = useState<LoginCredentials>({
      login: "",
      password: "",
    }),
    [loading, setLoading] = useState<boolean>(false),
    [error, setError] = useState<string | null>(null),
    handleChange = (err: ChangeEvent<HTMLInputElement>): void => {
      const { name, value } = err.target;
      setCredentials((prev) => ({ ...prev, [name]: value }));
    },
    executeLogin = async (): Promise<void> => {
      setLoading(true);
      try {
        await loginRequest(credentials);
        // solution temporaire pour voir le résultat de ce commit
        // eslint-disable-next-line no-console
        console.info("Authentification réussie !");
      } catch (err: unknown) {
        if (err instanceof Error) {
          setError(err.message);
        } else {
          setError("Une erreur inattendue est survenue.");
        }
      } finally {
        setLoading(false);
      }
    },
    handleSubmit = (err: SyntheticEvent<HTMLFormElement>): void => {
      err.preventDefault();
      setError(null);

      if (!credentials.login.trim() || !credentials.password) {
        setError("Veuillez remplir tous les champs.");
        return;
      }

      executeLogin().catch(() => {
        // Les erreurs d'API sont gérées dans le try/catch d'exécuteLogin
      });
    };

  return (
    <div className="auth-card">
      <h2>Connexion</h2>
      <p className="subtitle">Accédez à votre gestionnaire de contacts</p>

      {error && (
        <div className="alert error" role="alert">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate>
        <div className="form-group">
          <label htmlFor="login">Identifiant</label>
          <input
            type="text"
            id="login"
            name="login"
            value={credentials.login}
            onChange={handleChange}
            placeholder="ex: gaud0055"
            disabled={loading}
            required
            autoComplete="login"
          />
        </div>

        <div className="form-group">
          <label htmlFor="password">Mot de passe</label>
          <input
            type="password"
            id="password"
            name="password"
            value={credentials.password}
            onChange={handleChange}
            placeholder="••••••••"
            disabled={loading}
            required
            autoComplete="current-password"
          />
        </div>

        <button type="submit" className="btn-primary" disabled={loading}>
          {loading ? <Spinner /> : "Se connecter"}
        </button>
      </form>
    </div>
  );
};
