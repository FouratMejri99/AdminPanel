import { useState, useContext, useEffect, createContext } from "react";

export const Context = createContext();

export function AuthContext({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Check localStorage for existing session
        const storedUser = localStorage.getItem('adminUser');
        if (storedUser) {
            try {
                setUser(JSON.parse(storedUser));
            } catch (error) {
                console.error('Error parsing stored user:', error);
                localStorage.removeItem('adminUser');
            }
        }
        setLoading(false);
    }, []);

    const values = {
        user: user,
        setUser: setUser
    }
    
    return <Context.Provider value={values}>
        {!loading && children}
    </Context.Provider>
}