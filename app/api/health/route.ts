import { NextResponse } from "next/server"

export async function GET() {
  try {
    const backendUrl = process.env.NEXT_PUBLIC_API_URL || "https://backen.page.gd/api"

    // Try to reach backend health endpoint
    const response = await fetch(`${backendUrl}/health.php`, {
      method: "GET",
      headers: {
        Accept: "application/json",
      },
      signal: AbortSignal.timeout(5000),
    })

    if (response.ok) {
      const data = await response.json()
      return NextResponse.json({
        success: true,
        frontend: "healthy",
        backend: data,
        timestamp: new Date().toISOString(),
      })
    } else {
      return NextResponse.json(
        {
          success: false,
          frontend: "healthy",
          backend: "unreachable",
          error: `Backend returned status ${response.status}`,
          timestamp: new Date().toISOString(),
        },
        { status: 503 },
      )
    }
  } catch (error) {
    const errorMsg = error instanceof Error ? error.message : "Unknown error"
    return NextResponse.json(
      {
        success: false,
        frontend: "healthy",
        backend: "unreachable",
        error: errorMsg,
        timestamp: new Date().toISOString(),
      },
      { status: 503 },
    )
  }
}
