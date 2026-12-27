import { ThemeProvider } from "!context/ThemeProvider";
import { AppRoutes } from "./components/AppRoutes";
import ButtonThemes from "./components/ButtonThemes";
import Footer from "./components/Footer";
import Header from "./components/Header";
import Main from "./components/Main";
import { UserProvider } from "./context/UserProvider";

function App() {
  return (
    <ThemeProvider>
      <UserProvider>
        <div className="app-container">
          <Header>
            <h1>Haut de page</h1>
          </Header>
          <Main>
            <AppRoutes />
          </Main>
          <Footer>
            Bas de Page <br /> <ButtonThemes />
          </Footer>
        </div>
      </UserProvider>
    </ThemeProvider>
  );
}

export default App;
