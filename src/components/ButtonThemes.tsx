import useThemeContext from "!context/useThemeContext";

const ButtonThemes = () => {
  const { theme, toggleTheme } = useThemeContext();

  return (
    <button onClick={toggleTheme}>
      Thème actuel : {theme}, changer de thème
    </button>
  );
};

export default ButtonThemes;
