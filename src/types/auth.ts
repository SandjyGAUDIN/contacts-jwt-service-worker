export interface LoginCredentials {
  login: string;
  password: string;
}

// Utilisateur retourné par la route /masked
export interface User {
  login: string;
}

export type ServiceWorkerMessage =
  { type: "LOGGED_IN"; payload: User } | { type: "LOGGED_OUT" };
