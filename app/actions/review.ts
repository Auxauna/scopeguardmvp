"use server";

import { createClient } from "@/lib/supabase-server";

export async function acceptFinding(findingId: string) {
  try {
    const supabase = await createClient();

    const { error } = await supabase
      .from("diff_findings")
      .update({
        status: "ACCEPTED",
        human_reviewed_at: new Date().toISOString(),
        reviewed_by: null,
      })
      .eq("id", findingId);

    if (error) {
      return { error: "Failed to accept finding" };
    }

    return { success: true };
  } catch (error) {
    return { error: error instanceof Error ? error.message : "An error occurred" };
  }
}

export async function rejectFinding(findingId: string, reason?: string) {
  try {
    const supabase = await createClient();

    const { error } = await supabase
      .from("diff_findings")
      .update({
        status: "REJECTED",
        notes: reason || null,
        human_reviewed_at: new Date().toISOString(),
        reviewed_by: null,
      })
      .eq("id", findingId);

    if (error) {
      return { error: "Failed to reject finding" };
    }

    return { success: true };
  } catch (error) {
    return { error: error instanceof Error ? error.message : "An error occurred" };
  }
}

export async function bulkAccept(findingIds: string[]) {
  try {
    const supabase = await createClient();

    const { error } = await supabase
      .from("diff_findings")
      .update({
        status: "ACCEPTED",
        human_reviewed_at: new Date().toISOString(),
        reviewed_by: null,
      })
      .in("id", findingIds);

    if (error) {
      return { error: "Failed to accept findings" };
    }

    return { success: true };
  } catch (error) {
    return { error: error instanceof Error ? error.message : "An error occurred" };
  }
}

