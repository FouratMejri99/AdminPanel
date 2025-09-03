import { Context } from "@/context/AuthContext";
import { useContext } from "react";
import { Navigate } from "react-router-dom";

export const Protected = ({ children }) => {
    const { user } = useContext(Context);
    if (!user) {
        return <Navigate to={'/login'} replace />
    } else {
        return children
    }
}
