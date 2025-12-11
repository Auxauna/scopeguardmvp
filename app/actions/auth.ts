"use server";

import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

if (!supabaseUrl || !serviceRoleKey) {
  throw new Error("Missing Supabase credentials");
}

const adminClient = createClient(supabaseUrl, serviceRoleKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
});

export async function autoConfirmUser(email: string) {
  try {
    const { data: users, error: findError } = await adminClient.auth.admin.listUsers();
    
    if (findError) {
      return { error: findError.message };
    }

    const user = users.users.find((u) => u.email === email);
    
    if (!user) {
      return { error: "User not found" };
    }

    const { data, error } = await adminClient.auth.admin.updateUserById(user.id, {
      email_confirm: true,
    });

    if (error) {
      return { error: error.message };
    }

    return { success: true, userId: user.id };
  } catch (error) {
    return { error: error instanceof Error ? error.message : "Failed to confirm user" };
  }
}

