import { useContext } from "react";
import { AuthContext } from "./auth-context";

export { AuthProvider } from "./auth-provider";
export type { AuthContextType } from "./auth-context";

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
