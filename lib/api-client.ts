// API Client for PHP Backend Communication

interface ApiConfig {
  baseUrl: string
  timeout?: number
}

interface ApiResponse<T = any> {
  success: boolean
  data?: T
  message?: string
  error?: string
  errors?: Record<string, string[]>
  code?: string
}

class ApiClient {
  private baseUrl: string
  private timeout: number
  private token: string | null = null
  private proxyPath = "/api/proxy"

  constructor(config: ApiConfig) {
    this.baseUrl = config.baseUrl
    this.timeout = config.timeout || 30000

    // Load token from localStorage if available
    if (typeof window !== "undefined") {
      this.token = localStorage.getItem("auth_token")
    }
  }

  setToken(token: string | null) {
    this.token = token
    if (typeof window !== "undefined") {
      if (token) {
        localStorage.setItem("auth_token", token)
      } else {
        localStorage.removeItem("auth_token")
      }
    }
  }

  getToken(): string | null {
    return this.token
  }

  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<ApiResponse<T>> {
    const formattedEndpoint = endpoint.startsWith("/") ? endpoint : `/${endpoint}`

    const base =
      typeof window !== "undefined"
        ? window.location.origin
        : "https://v0-ecommerceplatformspecifications-three.vercel.app"

    let cleanPath = formattedEndpoint
    const urlParams = new URLSearchParams()

    if (formattedEndpoint.includes("?")) {
      const [path, query] = formattedEndpoint.split("?")
      cleanPath = path
      const existingParams = new URLSearchParams(query)
      existingParams.forEach((value, key) => urlParams.append(key, value))
    }

    const url = new URL(`${base}${this.proxyPath}`)
    url.searchParams.set("endpoint", cleanPath)
    urlParams.forEach((value, key) => url.searchParams.append(key, value))

    const headers: HeadersInit = {
      "Content-Type": "application/json",
      ...options.headers,
    }

    // Add authorization token if available
    if (this.token) {
      headers["Authorization"] = `Bearer ${this.token}`
    }

    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), this.timeout)

    try {
      console.log("[v0] API Client: Requesting", options.method || "GET", cleanPath)

      const response = await fetch(url.toString(), {
        ...options,
        headers,
        signal: controller.signal,
      })

      clearTimeout(timeoutId)

      // Validate JSON response
      const contentType = response.headers.get("content-type")
      if (!contentType || !contentType.includes("application/json")) {
        console.log("[v0] API Client: Invalid content-type:", contentType)
        const text = await response.text()
        return {
          success: false,
          error: "Invalid API response format (expected JSON)",
        }
      }

      const data = await response.json()
      console.log("[v0] API Client: Response received, success:", data.success)

      if (data.code === "BOT_PROTECTION") {
        console.log("[v0] API Client: Bot protection detected")
        return {
          success: false,
          error: "Backend hosting has bot protection enabled",
          code: "BOT_PROTECTION",
          message:
            data.message ||
            "Your backend hosting provider is blocking automated requests. Please upgrade to a hosting service without bot protection.",
        }
      }

      if (data.code === "CONNECTION_FAILED") {
        console.log("[v0] API Client: Connection failed")
        return {
          success: false,
          error: "Unable to reach backend server",
          code: "CONNECTION_FAILED",
          message: "The backend server at backen.page.gd could not be reached. Please check if it's online.",
        }
      }

      if (data.code === "PHP_ERROR") {
        console.log("[v0] API Client: PHP error detected")
        return {
          success: false,
          error: "Backend PHP error",
          code: "PHP_ERROR",
          message: "There is an error in the PHP backend code. Check server logs for details.",
        }
      }

      // Handle error responses
      if (!response.ok) {
        console.log("[v0] API Client: Request failed with status", response.status)
        return {
          success: false,
          error: data.error || data.message || `Request failed with status ${response.status}`,
          errors: data.errors,
        }
      }

      return {
        success: true,
        data: data.data || data,
        message: data.message,
      }
    } catch (error) {
      clearTimeout(timeoutId)

      if (error instanceof Error) {
        console.log("[v0] API Client: Exception:", error.message)
        let errorMessage = error.message

        // Provide helpful error messages
        if (errorMessage === "Failed to fetch") {
          errorMessage = "Network error. Please check your internet connection and try again."
        } else if (error.name === "AbortError") {
          errorMessage = "Request timeout. The server took too long to respond. Please try again."
        }

        return {
          success: false,
          error: errorMessage,
        }
      }

      return {
        success: false,
        error: "An unexpected error occurred",
      }
    }
  }

  async get<T>(endpoint: string, params?: Record<string, any>): Promise<ApiResponse<T>> {
    const queryString = params ? "?" + new URLSearchParams(params).toString() : ""
    return this.request<T>(`${endpoint}${queryString}`, { method: "GET" })
  }

  async post<T>(endpoint: string, data?: any): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, {
      method: "POST",
      body: JSON.stringify(data),
    })
  }

  async put<T>(endpoint: string, data?: any): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, {
      method: "PUT",
      body: JSON.stringify(data),
    })
  }

  async patch<T>(endpoint: string, data?: any): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, {
      method: "PATCH",
      body: JSON.stringify(data),
    })
  }

  async delete<T>(endpoint: string): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, { method: "DELETE" })
  }
}

const apiClient = new ApiClient({
  baseUrl: "/api/proxy",
  timeout: 30000,
})

export default apiClient
