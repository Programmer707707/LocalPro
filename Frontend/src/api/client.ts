import axios from "axios";

const client = axios.create({
    baseURL: "http://localhost:8000",
    headers: {
        "Content-Type": "application/json"
    }
})

client.interceptors.request.use((config) => {
    const token = localStorage.getItem("token")
    if (token){
        config.headers.Authorization = `Bearer ${token}`
    }

    return config
})

client.interceptors.response.use(
    (response) => response,
    (error) => {
        const status = error.response?.status
        const url = String(error.config?.url ?? "")
        const isAuthEndpoint = url.startsWith("/auth")
        const isOnAuthPage = window.location.pathname.startsWith("/login") || window.location.pathname.startsWith("/register")

        if(status === 401 && !isAuthEndpoint && !isOnAuthPage){
            localStorage.removeItem("token")
            window.location.href = "/login"
        }

        if (error.response?.status === 403) {
            const detail = error.response?.data?.detail
            if (detail === "account_disabled") {
                localStorage.removeItem("token")
                window.location.href = "/login?blocked=true"
        }
    }

        return Promise.reject(error)
    }
)

export default client
