import { type NextRequest, NextResponse } from "next/server"

/**
 * Next.js API Proxy Route
 * This route proxies requests from the frontend to the PHP backend.
 * It bypasses browser CORS restrictions and provides a single endpoint for all API calls.
 */

const BACKEND_URLS = [process.env.NEXT_PUBLIC_API_URL || "https://backen.page.gd/api"]

// Store cookies between requests to handle bot protection
const cookieStore = new Map<string, string>()

export async function GET(request: NextRequest) {
  return handleProxyRequest(request)
}

export async function POST(request: NextRequest) {
  return handleProxyRequest(request)
}

export async function PUT(request: NextRequest) {
  return handleProxyRequest(request)
}

export async function PATCH(request: NextRequest) {
  return handleProxyRequest(request)
}

export async function DELETE(request: NextRequest) {
  return handleProxyRequest(request)
}

async function handleProxyRequest(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams
  const endpoint = searchParams.get("endpoint")

  if (!endpoint) {
    return NextResponse.json({ success: false, error: "No endpoint provided" }, { status: 400 })
  }

  const normalizedEndpoint = endpoint.startsWith("/") ? endpoint : `/${endpoint}`

  const forwardParams = new URLSearchParams()
  searchParams.forEach((value, key) => {
    if (key !== "endpoint") {
      forwardParams.append(key, value)
    }
  })

  const errors: string[] = []

  for (const baseUrl of BACKEND_URLS) {
    const cleanBaseUrl = baseUrl.endsWith("/") ? baseUrl.slice(0, -1) : baseUrl
    const forwardUrl = `${cleanBaseUrl}${normalizedEndpoint}${forwardParams.toString() ? "?" + forwardParams.toString() : ""}`

    console.log("[v0] Proxy attempting request to:", forwardUrl)

    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        const headers = new Headers()
        headers.set("Content-Type", "application/json")
        headers.set("Accept", "application/json, text/plain, */*")
        headers.set(
          "User-Agent",
          "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
        )
        headers.set("Accept-Language", "en-US,en;q=0.9")
        headers.set("Cache-Control", "no-cache")
        headers.set("Pragma", "no-cache")
        headers.set("Sec-Fetch-Dest", "empty")
        headers.set("Sec-Fetch-Mode", "cors")
        headers.set("Sec-Fetch-Site", "cross-site")
        headers.set("Referer", "https://v0-ecommerceplatformspecifications-three.vercel.app/")
        headers.set("Origin", "https://v0-ecommerceplatformspecifications-three.vercel.app")

        const storedCookie = cookieStore.get(baseUrl)
        if (storedCookie) {
          headers.set("Cookie", storedCookie)
        }

        const authHeader = request.headers.get("Authorization")
        if (authHeader) {
          headers.set("Authorization", authHeader)
        }

        const body = request.method !== "GET" && request.method !== "HEAD" ? await request.text() : undefined

        const response = await fetch(forwardUrl, {
          method: request.method,
          headers,
          body,
          signal: AbortSignal.timeout(30000),
        })

        const setCookie = response.headers.get("set-cookie")
        if (setCookie) {
          const currentCookies = cookieStore.get(baseUrl) || ""
          const newCookies = setCookie
            .split(",")
            .map((c) => c.split(";")[0].trim())
            .join("; ")
          cookieStore.set(baseUrl, currentCookies ? `${currentCookies}; ${newCookies}` : newCookies)
        }

        const contentType = response.headers.get("content-type") || ""
        const responseText = await response.text()

        console.log("[v0] Proxy response status:", response.status)
        console.log("[v0] Proxy content-type:", contentType)
        console.log("[v0] Proxy response preview:", responseText.substring(0, 200))

        const isBotProtection =
          responseText.includes("<html") ||
          responseText.includes("<!DOCTYPE") ||
          responseText.includes("aes.js") ||
          responseText.includes("toNumbers") ||
          responseText.includes("toHex") ||
          responseText.includes("cloudflare") ||
          responseText.includes("ddos-guard") ||
          responseText.includes("protection") ||
          responseText.includes("<script") ||
          (responseText.includes("<") && !contentType.includes("json"))

        if (isBotProtection) {
          console.log("[v0] Proxy detected bot protection")

          if (attempt === 0 && setCookie) {
            console.log("[v0] Proxy retrying with newly received cookies...")
            continue
          }

          return NextResponse.json(
            {
              success: false,
              error: "Backend hosting provider blocking requests",
              code: "BOT_PROTECTION",
              message:
                "The backend at backen.page.gd has bot protection enabled that blocks automated requests from the server.",
              details: {
                detected: "HTML/JavaScript challenge page instead of JSON response",
                hosting: "page.gd free hosting",
              },
              solutions: [
                "Upgrade to paid hosting without bot protection (Hostinger, Namecheap, etc.)",
                "Use a cloud platform (Vercel, Netlify, Railway) that supports PHP",
                "Deploy PHP backend to a VPS or dedicated server",
                "Contact page.gd support to disable bot protection for API endpoints",
              ],
            },
            { status: 503 },
          )
        }

        try {
          const data = JSON.parse(responseText)
          console.log("[v0] Proxy successfully parsed JSON response")
          return NextResponse.json(data, { status: response.status })
        } catch (jsonError) {
          console.log("[v0] Proxy failed to parse JSON:", jsonError)

          if (
            responseText.includes("<?php") ||
            responseText.includes("Parse error") ||
            responseText.includes("Fatal error")
          ) {
            return NextResponse.json(
              {
                success: false,
                error: "PHP backend error",
                code: "PHP_ERROR",
                details: responseText.substring(0, 500),
                message: "There is a syntax or runtime error in the PHP backend code",
              },
              { status: 500 },
            )
          }

          if (attempt < 2) {
            console.log(`[v0] Proxy retrying after invalid response (attempt ${attempt + 1})`)
            await new Promise((resolve) => setTimeout(resolve, 1000 * (attempt + 1)))
            continue
          }

          errors.push(`${baseUrl}: Invalid response format - ${responseText.substring(0, 100)}`)
          break
        }
      } catch (error) {
        const errorMsg = error instanceof Error ? error.message : "Unknown error"
        console.log("[v0] Proxy request error:", errorMsg)

        if (
          attempt < 2 &&
          (errorMsg.includes("timeout") || errorMsg.includes("fetch") || errorMsg.includes("ECONNREFUSED"))
        ) {
          console.log(`[v0] Proxy retrying after network error (attempt ${attempt + 1})`)
          await new Promise((resolve) => setTimeout(resolve, 1000 * (attempt + 1)))
          continue
        }

        errors.push(`${baseUrl}: ${errorMsg}`)
        break
      }
    }
  }

  console.log("[v0] Proxy all attempts failed:", errors)
  return NextResponse.json(
    {
      success: false,
      error: "Failed to connect to backend",
      code: "CONNECTION_FAILED",
      details: errors,
      backend: BACKEND_URLS[0],
      troubleshooting: [
        "Check if " + BACKEND_URLS[0] + " is accessible in your browser",
        "Verify PHP files are uploaded to the hosting server",
        "Check hosting provider dashboard for error logs",
        "Test with a simple PHP file (e.g., <?php echo json_encode(['test' => true]); ?>)",
        "Consider using different hosting without bot protection",
      ],
    },
    { status: 502 },
  )
}
