import api from "./api";

export const login = async (username, password) => {
    const response = await api.post("/auth/login", {
        username,
        password,
    });

    localStorage.setItem(
        "token",
        response.data.access_token
    );

    return response.data;
};

export const logout = () => {
    localStorage.removeItem("token");
};

export const getToken = () => {
    return localStorage.getItem("token");
};

export const isAuthenticated = () => {
    return !!localStorage.getItem("token");
};