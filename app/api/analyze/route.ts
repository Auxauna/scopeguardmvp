import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {

    const { projectId } = await request.json();

    if (!projectId) {
      return NextResponse.json(
        { error: "Project ID is required" },
        { status: 400 }
      );
    }

    const baseUrl = request.nextUrl.origin;

    const parseResponse = await fetch(`${baseUrl}/api/mock-parse`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Cookie: request.headers.get("cookie") || "",
      },
      body: JSON.stringify({ projectId }),
    });

    if (!parseResponse.ok) {
      const error = await parseResponse.json();
      return NextResponse.json(
        { error: error.error || "Failed to parse document" },
        { status: parseResponse.status }
      );
    }

    await new Promise((resolve) => setTimeout(resolve, 2000));

    const compareResponse = await fetch(`${baseUrl}/api/compare`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Cookie: request.headers.get("cookie") || "",
      },
      body: JSON.stringify({ projectId }),
    });

    if (!compareResponse.ok) {
      const error = await compareResponse.json();
      return NextResponse.json(
        { error: error.error || "Failed to compare documents" },
        { status: compareResponse.status }
      );
    }

    const compareResult = await compareResponse.json();

    return NextResponse.json({
      success: true,
      findingsCount: compareResult.findingsCount,
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "An error occurred" },
      { status: 500 }
    );
  }
}

