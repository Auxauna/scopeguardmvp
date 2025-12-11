import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase-server";

const TOLERANCE_INCHES = 0.5;

interface Div14Specs {
  hoistway_width_inches?: number;
  hoistway_depth_inches?: number;
  floor_to_floor_heights?: number[];
  capacity_pounds?: number;
  speed_fpm?: number;
  power_requirements_volts?: number;
}

interface SSheetsData {
  hoistway_width_inches?: number;
  hoistway_depth_inches?: number;
  floor_to_floor_heights?: number[];
  structural_load_requirements_pounds?: number;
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
    const supabase = await createClient();

    const { projectId } = await request.json();

    if (!projectId) {
      return NextResponse.json(
        { error: "Project ID is required" },
        { status: 400 }
      );
    }

    const { data: parsedData, error: fetchError } = await supabase
      .from("mock_parsed_data")
      .select("*")
      .eq("project_id", projectId)
      .single();

    if (fetchError || !parsedData) {
      return NextResponse.json(
        { error: "No parsed data found. Please run analysis first." },
        { status: 404 }
      );
    }

    const div14Specs = parsedData.div14_specs as Div14Specs;
    const sSheetsData = parsedData.s_sheets_data as SSheetsData;

    const findings = compareDimensions(div14Specs, sSheetsData);

    const findingsToInsert = findings.map((finding) => ({
      project_id: projectId,
      ...finding,
    }));

    const { error: insertError } = await supabase
      .from("diff_findings")
      .insert(findingsToInsert);

    if (insertError) {
      return NextResponse.json(
        { error: "Failed to store findings" },
        { status: 500 }
      );
    }

    await supabase
      .from("projects")
      .update({ status: "ready_for_review" })
      .eq("id", projectId);

    return NextResponse.json({
      success: true,
      findingsCount: findings.length,
      findings,
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "An error occurred" },
      { status: 500 }
    );
  }
}

