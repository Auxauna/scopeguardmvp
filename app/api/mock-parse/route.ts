import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase-server";
import { openai } from "@/lib/openai";

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();

    const { projectId } = await request.json();

    if (!projectId) {
      return NextResponse.json(
        { error: "Project ID is required" },
        { status: 400 }
      );
    }

    const completion = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: `You are an expert at extracting elevator specifications from construction documents. Generate realistic mock data that simulates what would be extracted from a Bid Set PDF for an elevator contractor.

Generate JSON data with two main sections:
1. div14_specs: Division 14 (Conveying Systems) specifications including:
   - elevator_type (passenger, freight, service, etc.)
   - capacity_pounds
   - speed_fpm
   - hoistway_width_inches
   - hoistway_depth_inches
   - floor_to_floor_heights (array of heights in inches)
   - power_requirements_volts
   - machine_room_requirements

2. s_sheets_data: Structural (S-Sheets) data including:
   - hoistway_width_inches (actual from structural drawings)
   - hoistway_depth_inches (actual from structural drawings)
   - floor_to_floor_heights (array of actual heights in inches)
   - structural_load_requirements_pounds

IMPORTANT: Create intentional discrepancies - some dimensions should match, some should not. This makes the demo realistic. For example:
- Div 14 might require 72" width, but S-Sheets shows 68" (4" discrepancy = SILENT CREEP)
- Some floor heights might match exactly (VERIFIED CLAIM)
- Some might be slightly off (within tolerance = OK)
- Some might be significantly different (SILENT CREEP)

Return ONLY valid JSON, no markdown formatting.`,
        },
        {
          role: "user",
          content: "Generate realistic elevator specification mock data with intentional discrepancies between Div 14 requirements and S-Sheets actual dimensions.",
        },
      ],
      response_format: { type: "json_object" },
      temperature: 0.7,
    });

    const mockData = JSON.parse(completion.choices[0].message.content || "{}");

    const { error } = await supabase.from("mock_parsed_data").insert({
      project_id: projectId,
      div14_specs: mockData.div14_specs || {},
      s_sheets_data: mockData.s_sheets_data || {},
    });

    if (error) {
      return NextResponse.json(
        { error: "Failed to store parsed data" },
        { status: 500 }
      );
    }

    await supabase
      .from("projects")
      .update({ status: "processing" })
      .eq("id", projectId);

    return NextResponse.json({
      success: true,
      data: mockData,
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "An error occurred" },
      { status: 500 }
    );
  }
}

