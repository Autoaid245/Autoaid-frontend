// src/context/AuthContext.jsx
import React, { createContext, useContext, useState } from "react";
import axios from "axios";

const AuthContext = createContext();
export const useAuth = () => useContext(AuthContext);

const API = "http://localhost:5001/api/auth";

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const token = localStorage.getItem("autoaid_token");
    const storedUser = localStorage.getItem("autoaid_user");
    if (token && storedUser) {
      try {
        return JSON.parse(storedUser);
      } catch {
        return { token };
      }
    }
    return null;
  });

  const login = async (email, password) => {
    const res = await axios.post(`${API}/login`, { email, password });

    // backend returns { token, user }
    const loggedUser = {
      ...res.data.user,
      token: res.data.token,
      id: res.data.user._id || res.data.user.id, // normalize
    };

    localStorage.setItem("autoaid_token", res.data.token);
    localStorage.setItem("autoaid_user", JSON.stringify(loggedUser));

    setUser(loggedUser);
    return loggedUser;
  };

  const signup = async (formData) => {
    const res = await axios.post(`${API}/signup`, formData);
    return res.data;
  };

  const logout = () => {
    localStorage.removeItem("autoaid_token");
    localStorage.removeItem("autoaid_user");
    setUser(null);
  };
  
  // inside AuthProvider return:
<AuthContext.Provider value={{ user, setUser, login, signup, logout }}>
  {children}
</AuthContext.Provider>


  return (
    <AuthContext.Provider value={{ user, setUser, login, signup, logout }}>
      {children}
    </AuthContext.Provider>
  );
};
