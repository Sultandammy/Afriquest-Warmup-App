"use server";

import { createClient } from "@/lib/supabase/server";
import { IUpdateList, ICreateList, IList } from "@/types/list.types";
import { IServiceResponse } from "@/types/response.types";

export async function getUserLists(): Promise<IServiceResponse<IList[]>> {
  try {
    const supabase = await createClient();

    // Get authenticated user
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return {
        success: false,
        message: "Unauthorized",
        data: null,
      };
    }

    // Fetch lists belonging to the authenticated user
    const { data, error } = await supabase
      .from("lists_with_counts")
      .select(
        ` *,
            items (*)
        `,
      )
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });

    if (error) {
      return {
        success: false,
        message: error.message,
        data: null,
      };
    }

    return {
      success: true,
      message: "Lists retrieved successfully",
      data,
    };
  } catch {
    return {
      success: false,
      message: "An unexpected error occurred",
      data: null,
    };
  }
}

export async function getListById(
  listId: string,
): Promise<IServiceResponse<IList>> {
  const supabase = await createClient();

  // Get authenticated user
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return {
      success: false,
      message: "Unauthorized",
      data: null,
    };
  }

  // Validate list ID
  if (!listId) {
    return {
      success: false,
      message: "List ID is required",
      data: null,
    };
  }

  // Retrieve list and its associated items
  const { data, error } = await supabase
    .from("lists")
    .select(
      `
      *,
      items (*)
    `,
    )
    .eq("id", listId)
    .eq("user_id", user.id)
    .maybeSingle();

  if (error) {
    return {
      success: false,
      message: error.message,
      data: null,
    };
  }

  if (!data) {
    return {
      success: false,
      message: "List not found",
      data: null,
    };
  }

  return {
    success: true,
    message: "List retrieved successfully",
    data: data as IList,
  };
}
export async function createList(
  request: ICreateList,
): Promise<IServiceResponse<IList>> {
  try {
    const supabase = await createClient();

    // Get authenticated user
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return {
        success: false,
        message: "Unauthorized",
        data: null,
      };
    }

    // Validate input
    if (!request.name || !request.name.trim()) {
      return {
        success: false,
        message: "List name is required",
        data: null,
      };
    }

    // Create list
    const { data, error } = await supabase
      .from("lists")
      .insert({
        name: request.name.trim(),
        description: request.description.trim(),
        user_id: user.id,
      })
      .select()
      .single();

    if (error) {
      return {
        success: false,
        message: error.message,
        data: null,
      };
    }

    return {
      success: true,
      message: "List created successfully",
      data: data as IList,
    };
  } catch {
    return {
      success: false,
      message: "An unexpected error occurred",
      data: null,
    };
  }
}

export async function updateList(
  request: IUpdateList,
): Promise<IServiceResponse<IList>> {
  try {
    const supabase = await createClient();

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return {
        success: false,
        message: "Unauthorized",
        data: null,
      };
    }

    if (!request.id) {
      return {
        success: false,
        message: "List ID is required",
        data: null,
      };
    }

    // Separate ID from the fields to update
    const { id, ...updates } = request;

    // Ensure there is at least one field to update
    const updateFields = Object.fromEntries(
      Object.entries(updates).filter(([_, value]) => value !== undefined),
    );

    if (Object.keys(updateFields).length === 0) {
      return {
        success: false,
        message: "No fields provided for update",
        data: null,
      };
    }

    const { data, error } = await supabase
      .from("lists")
      .update({
        ...updateFields,
        updated_at: new Date().toISOString(),
      })
      .eq("id", id)
      .eq("user_id", user.id)
      .select()
      .maybeSingle();

    if (error) throw error;

    if (!data) {
      return {
        success: false,
        message: "List not found",
        data: null,
      };
    }

    return {
      success: true,
      message: "List updated successfully",
      data,
    };
  } catch (error) {
    console.error("Update list error:", error);

    return {
      success: false,
      message: "Unable to update list",
      data: null,
    };
  }
}
// DELETE LIST
export async function deleteList(
  id: string,
): Promise<IServiceResponse<boolean>> {
  try {
    const supabase = await createClient();

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return {
        success: false,
        message: "Unauthorized",
        data: null,
      };
    }

    if (!id) {
      return {
        success: false,
        message: "List ID is required",
        data: null,
      };
    }

    const { data, error } = await supabase
      .from("lists")
      .delete()
      .eq("id", id)
      .eq("user_id", user.id)
      .select("id")
      .maybeSingle();

    if (error) throw error;

    if (!data) {
      return {
        success: false,
        message: "List not found",
        data: null,
      };
    }

    return {
      success: true,
      message: "List deleted successfully",
      data: true,
    };
  } catch (error) {
    console.error("Delete list error:", error);

    return {
      success: false,
      message: "Unable to delete list",
      data: null,
    };
  }
}
