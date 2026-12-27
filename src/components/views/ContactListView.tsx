import { useEffect, useState } from "react";
import { getAvatarUrl, getContacts } from "../../api/contacts";
import type { Contact } from "../../types/contact";
import { Spinner } from "../Spinner";

export const ContactListView = () => {
  const [contacts, setContacts] = useState<Contact[] | null>(null),
    [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getContacts()
      .then(setContacts)
      .catch(() => {
        setError("Impossible de récupérer les contacts.");
      });
  }, []);

  if (error) {
    return <p className="alert error">{error}</p>;
  }

  if (!contacts) {
    return <Spinner />;
  }

  return (
    <section>
      <h2>Mes contacts</h2>
      <ul className="contact-list">
        {contacts.map((contact) => (
          <li className="contact-card" key={contact.id ?? contact.user.login}>
            <img
              alt={`Avatar de ${contact.user.login}`}
              className="contact-avatar"
              src={getAvatarUrl(contact.user.login)}
            />
            <div className="contact-info">
              <strong>
                {contact.user.firstname} {contact.user.lastname}
              </strong>
              <span>{contact.user.login}</span>
              <span>{contact.types?.join(", ")}</span>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
};
