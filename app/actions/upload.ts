"use server";

import { createClient } from "@/lib/supabase-server";
import { uploadPDF } from "@/lib/blob";

export async function createProject(formData: FormData) {
  try {
    const supabase = await createClient();

    const name = formData.get("name") as string;
    const gc_name = formData.get("gc_name") as string;
    const bid_date = formData.get("bid_date") as string;
    const file = formData.get("file") as File;

    if (!file || file.type !== "application/pdf") {
      return { error: "Please upload a valid PDF file" };
    }

    const { data: project, error: projectError } = await supabase
      .from("projects")
      .insert({
        user_id: "00000000-0000-0000-0000-000000000000",
        name,
        gc_name,
        bid_date,
        status: "draft",
      })
      .select()
      .single();

    if (projectError) {
      return { error: "Failed to create project" };
    }

    const blobUrl = await uploadPDF(file, project.id);

    const { error: bidSetError } = await supabase.from("bid_sets").insert({
      project_id: project.id,
      file_name: file.name,
      blob_url: blobUrl,
      file_size: file.size,
    });

    if (bidSetError) {
      return { error: "Failed to save file information" };
    }

    return { projectId: project.id };
  } catch (error) {
    return { error: error instanceof Error ? error.message : "An error occurred" };
  }
}

