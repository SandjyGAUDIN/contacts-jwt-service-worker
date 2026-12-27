import type { LoginCredentials } from "../types/auth";
import API_BASE_URL from "./config";

/**
 * Envoie les identifiants. Le JWT est intercepté par le service worker.
 * Lève une erreur si l'authentification échoue.
 */
async function loginRequest(credentials: LoginCredentials): Promise<void> {
  const response = await fetch(`${API_BASE_URL}/token/auth`, {
    body: JSON.stringify(credentials),
    headers: {
      "Content-Type": "application/json",
    },
    method: "POST",
  }).catch(() => {
    throw new Error("Impossible de contacter le serveur.");
  });

  // fetch ne rejette pas sur un 401 : il faut tester le statut
  if (!response.ok) {
    throw new Error(
      response.status >= 500
        ? "Erreur du serveur, veuillez réessayer plus tard."
        : "Identifiant ou mot de passe incorrect.",
    );
  }
}

export default loginRequest;
