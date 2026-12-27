import { Link, Route, Switch } from "wouter";
import { useUser } from "../context/UserContext";
import type { User } from "../types/auth";
import { LoginForm } from "./LoginForm";
import { ContactListView } from "./views/ContactListView";
import { NotFoundView } from "./views/NotFoundView";
import { UserProfileView } from "./views/UserProfileView";

const Navigation = ({ user }: { user: User }) => (
  <nav>
    Connecté en tant que : <strong>{user.login}</strong> |{" "}
    <Link href="/">Mes contacts</Link> | <Link href="/profile">Mon profil</Link>
  </nav>
);

// eslint-disable-next-line one-var
export const AppRoutes = () => {
  const user = useUser();

  return (
    <Switch>
      <Route path="/">
        {user ? (
          <>
            <Navigation user={user} />
            <ContactListView />
          </>
        ) : (
          <LoginForm />
        )}
      </Route>
      <Route path="/profile">
        {user ? (
          <>
            <Navigation user={user} />
            <UserProfileView user={user} />
          </>
        ) : (
          <LoginForm />
        )}
      </Route>
      <Route component={NotFoundView} />
    </Switch>
  );
};
