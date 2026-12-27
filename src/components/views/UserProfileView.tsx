import type { User } from "../../types/auth";

export const UserProfileView = ({ user }: { user: User }) => (
  <section>
    <h2>Mon profil</h2>
    <p>
      <strong>Login :</strong> {user.login}
    </p>
  </section>
);
