import type { Contact } from "../types/contact";
import API_BASE_URL from "./config";
export async function getContacts(): Promise<Contact[]> {
  const response = await fetch(`${API_BASE_URL}/contacts`);

  if (!response.ok) {
    throw new Error("Impossible de récupérer les contacts.");
  }

  // eslint-disable-next-line one-var
  const data = (await response.json()) as Contact[] | { member?: Contact[] };

  return Array.isArray(data) ? data : (data.member ?? []);
}

export function getAvatarUrl(login: string): string {
  return `${API_BASE_URL}/users/${encodeURIComponent(login)}/avatar`;
}
