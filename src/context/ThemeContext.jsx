import React, { createContext, useContext, useState, useEffect } from 'react';

const ThemeContext = createContext();

export const ThemeProvider = ({ children }) => {
  const [darkMode, setDarkMode] = useState(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('theme');
      if (saved) return saved === 'dark';
      return window.matchMedia('(prefers-color-scheme: dark)').matches;
    }
    return false;
  });

  // Texto grande: aumenta el tamaño base y, con él, todo lo medido en rem
  const [textoGrande, setTextoGrande] = useState(() => typeof window !== 'undefined' && localStorage.getItem('textoGrande') === '1');
  useEffect(() => {
    document.documentElement.classList.toggle('texto-grande', textoGrande);
    localStorage.setItem('textoGrande', textoGrande ? '1' : '0');
  }, [textoGrande]);

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [darkMode]);

  return (
    <ThemeContext.Provider value={{ darkMode, setDarkMode, textoGrande, setTextoGrande }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);
