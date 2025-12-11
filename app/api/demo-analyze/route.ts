import { NextRequest, NextResponse } from "next/server";
import { openai } from "@/lib/openai";

const TOLERANCE_INCHES = 0.5;

interface Div14Specs {
  hoistway_width_inches?: number;
  hoistway_depth_inches?: number;
  floor_to_floor_heights?: number[];
}

interface SSheetsData {
  hoistway_width_inches?: number;
  hoistway_depth_inches?: number;
  floor_to_floor_heights?: number[];
}

interface Finding {
  finding_type: "VERIFIED_CLAIM" | "SILENT_CREEP";
  spec_requirement: string;
  actual_value: string;
  discrepancy: string;
  severity: "HIGH" | "MEDIUM" | "LOW";
}

function compareDimensions(
  div14: Div14Specs,
  sSheets: SSheetsData
): Finding[] {
  const findings: Finding[] = [];

  if (div14.hoistway_width_inches && sSheets.hoistway_width_inches) {
    const diff = Math.abs(
      div14.hoistway_width_inches - sSheets.hoistway_width_inches
    );
    if (diff <= TOLERANCE_INCHES) {
      findings.push({
        finding_type: "VERIFIED_CLAIM",
        spec_requirement: `Hoistway width: ${div14.hoistway_width_inches}" (Div 14)`,
        actual_value: `${sSheets.hoistway_width_inches}" (S-Sheets)`,
        discrepancy: `Match (within ${diff.toFixed(2)}" tolerance)`,
        severity: "LOW",
      });
    } else {
      const severity = diff > 6 ? "HIGH" : diff > 3 ? "MEDIUM" : "LOW";
      findings.push({
        finding_type: "SILENT_CREEP",
        spec_requirement: `Hoistway width: ${div14.hoistway_width_inches}" (Div 14)`,
        actual_value: `${sSheets.hoistway_width_inches}" (S-Sheets)`,
        discrepancy: `${diff.toFixed(2)}" difference`,
        severity,
      });
    }
  }

  if (div14.hoistway_depth_inches && sSheets.hoistway_depth_inches) {
    const diff = Math.abs(
      div14.hoistway_depth_inches - sSheets.hoistway_depth_inches
    );
    if (diff <= TOLERANCE_INCHES) {
      findings.push({
        finding_type: "VERIFIED_CLAIM",
        spec_requirement: `Hoistway depth: ${div14.hoistway_depth_inches}" (Div 14)`,
        actual_value: `${sSheets.hoistway_depth_inches}" (S-Sheets)`,
        discrepancy: `Match (within ${diff.toFixed(2)}" tolerance)`,
        severity: "LOW",
      });
    } else {
      const severity = diff > 6 ? "HIGH" : diff > 3 ? "MEDIUM" : "LOW";
      findings.push({
        finding_type: "SILENT_CREEP",
        spec_requirement: `Hoistway depth: ${div14.hoistway_depth_inches}" (Div 14)`,
        actual_value: `${sSheets.hoistway_depth_inches}" (S-Sheets)`,
        discrepancy: `${diff.toFixed(2)}" difference`,
        severity,
      });
    }
  }

  if (
    div14.floor_to_floor_heights &&
    sSheets.floor_to_floor_heights &&
    div14.floor_to_floor_heights.length > 0 &&
    sSheets.floor_to_floor_heights.length > 0
  ) {
    const minLength = Math.min(
      div14.floor_to_floor_heights.length,
      sSheets.floor_to_floor_heights.length
    );

    for (let i = 0; i < minLength; i++) {
      const div14Height = div14.floor_to_floor_heights[i];
      const sSheetsHeight = sSheets.floor_to_floor_heights[i];
      const diff = Math.abs(div14Height - sSheetsHeight);

      if (diff <= TOLERANCE_INCHES) {
        findings.push({
          finding_type: "VERIFIED_CLAIM",
          spec_requirement: `Floor ${i + 1} to Floor ${i + 2} height: ${div14Height}" (Div 14)`,
          actual_value: `${sSheetsHeight}" (S-Sheets)`,
          discrepancy: `Match (within ${diff.toFixed(2)}" tolerance)`,
          severity: "LOW",
        });
      } else {
        const severity = diff > 12 ? "HIGH" : diff > 6 ? "MEDIUM" : "LOW";
        findings.push({
          finding_type: "SILENT_CREEP",
          spec_requirement: `Floor ${i + 1} to Floor ${i + 2} height: ${div14Height}" (Div 14)`,
          actual_value: `${sSheetsHeight}" (S-Sheets)`,
          discrepancy: `${diff.toFixed(2)}" difference`,
          severity,
        });
      }
    }
  }

  return findings;
}

export async function POST(request: NextRequest) {
  try {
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

    const div14Specs = mockData.div14_specs as Div14Specs;
    const sSheetsData = mockData.s_sheets_data as SSheetsData;

    const findings = compareDimensions(div14Specs, sSheetsData);

    return NextResponse.json({
      success: true,
      findingsCount: findings.length,
      findings,
      div14Specs,
      sSheetsData,
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "An error occurred" },
      { status: 500 }
    );
  }
}

