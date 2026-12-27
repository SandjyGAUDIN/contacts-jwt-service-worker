import React from "react";
import useThemeContext from "!context/useThemeContext";

const Footer = ({ children }: React.PropsWithChildren) => {
  const { theme } = useThemeContext();

  return (
    <footer>
      <p>Thème actuel : {theme}</p>
      {children}
    </footer>
  );
};

export default Footer;
