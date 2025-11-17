// src/theme/ThemeContext.js
import React, { createContext, useContext, useState } from 'react';

const ThemeContext = createContext();

export function ThemeProvider({ children }) {
  const [dark, setDark] = useState(true);
  const toggleTheme = () => setDark((prev) => !prev);

  const theme = {
    dark,
    colors: {
      background: dark ? '#000' : '#fff',
      card: dark ? '#111' : '#f5f5f5',
      text: dark ? '#fff' : '#111',
      subtext: dark ? '#aaa' : '#555',
      border: dark ? '#444' : '#ccc',
      accent: '#C30092',
    },
  };

  return (
    <ThemeContext.Provider value={{ ...theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
