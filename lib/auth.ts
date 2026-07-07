import Cookies from "js-cookie";

export const setAuthToken = (token: string) => {
    Cookies.set("token", token, { expires: 7 });
};

export const getAuthToken = () => {
    return Cookies.get("token");
};

export const removeAuthToken = () => {
    Cookies.remove("token");
};

export const isAuthenticated = () => {
    return !!getAuthToken();
};

export interface UserSession {
    userId: string;
    email: string;
    role: "user" | "admin";
    username?: string;
    firstName?: string;
    lastName?: string;
    imageUrl?: string;
}

// Helper to decode basic information from the JWT client-side if needed (optional)
export const decodeTokenPayload = (token: string): any => {
    try {
        const base64Url = token.split(".")[1];
        const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
        const jsonPayload = decodeURIComponent(
            atob(base64)
                .split("")
                .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
                .join("")
        );
        return JSON.parse(jsonPayload);
    } catch (e) {
        return null;
    }
};
