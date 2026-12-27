import { Link } from "wouter";

export const NotFoundView = () => (
  <section>
    <h2>Page introuvable</h2>
    <p>Cette adresse n’existe pas.</p>
    <Link href="/">Revenir à l’accueil</Link>
  </section>
);
