import {
  createContext,
  useContext,
  useState,
  useEffect
} from "react";

const API_URL = (
  import.meta.env.VITE_API_URL || ""
).replace(/\/$/, "");


const AuthContext = createContext();

export function AuthProvider({ children }) {

  const [user, setUser] = useState(null);

  const [token, setToken] = useState(
    localStorage.getItem("token") || null
  );

  const [loading, setLoading] = useState(true);

  // Verify login using the backend
  useEffect(() => {

    const verifyUser = async () => {

      if (!token) {
        setUser(null);
        setLoading(false);
        return;
      }

      try {
        // Verify login using the backend
        const response = await fetch(`${API_URL}/api/auth/me`, {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`
          }
        });

        if (!response.ok) {
          throw new Error("Authentication failed");
        }

        const data = await response.json();

        // Use user information returned by MongoDB
        setUser(data.user);

        // Update Local Storage with verified information
        localStorage.setItem(
          "user",
          JSON.stringify(data.user)
        );

      } catch (error) {

        console.error("Authentication verification failed:", error);

        localStorage.removeItem("token");
        localStorage.removeItem("user");

        setToken(null);
        setUser(null);

      } finally {

        setLoading(false);

      }

    };

    verifyUser();

  }, [token]);


  // Login
  const login = (newToken, authenticatedUser) => {

    localStorage.setItem("token", newToken);
    localStorage.setItem(
      "user",
      JSON.stringify(authenticatedUser)
    );

    setUser(authenticatedUser);
    setToken(newToken);
    setLoading(false);

  };


  // Logout
  const logout = () => {

    localStorage.removeItem("token");
    localStorage.removeItem("user");

    setToken(null);
    setUser(null);
    setLoading(false);

  };


  // Authentication status
  const isAuthenticated = !!token && !!user;


  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated,
        login,
        logout
      }}
    >
      {children}
    </AuthContext.Provider>
  );

}


// Custom hook
export function useAuth() {
  return useContext(AuthContext);
}