import React, { createContext, useContext, useState, useEffect } from 'react';
import { account, teams, ADMIN_USER_ID, TEAM_DOCENTES } from '../lib/appwrite';

// Puede editar quien sea el usuario propietario o pertenezca al equipo «Docentes».
// La seguridad real la ponen los permisos de las colecciones y del bucket en Appwrite.
const esDocente = async (cuenta) => {
  if (cuenta.$id === ADMIN_USER_ID) return true;
  if (!TEAM_DOCENTES) return false;
  try {
    const { teams: equipos } = await teams.list();
    return equipos.some(t => t.$id === TEAM_DOCENTES);
  } catch {
    return false;
  }
};

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [isAdmin, setIsAdmin] = useState(false);
  const [user, setUser] = useState(null);
  const [showLoginModal, setShowLoginModal] = useState(false);

  useEffect(() => {
    const initAuth = async () => {
      try {
        const currentAccount = await account.get();
        if (await esDocente(currentAccount)) {
          setUser(currentAccount);
          setIsAdmin(true);
        }
      } catch { setIsAdmin(false); }
    };
    initAuth();
  }, []);

  const login = async (email, password) => {
    await account.createEmailPasswordSession(email, password);
    const cu = await account.get();
    if (!(await esDocente(cu))) {
      await account.deleteSession('current');
      throw new Error('Este usuario no tiene permisos de docente.');
    }
    setUser(cu); 
    setIsAdmin(true);
  };

  const logout = async () => {
    try { await account.deleteSession('current'); } catch {}
    setIsAdmin(false); 
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ isAdmin, user, login, logout, showLoginModal, setShowLoginModal }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
