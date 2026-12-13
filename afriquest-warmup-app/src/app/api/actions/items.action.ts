"use server";

import { createClient } from "@/lib/supabase/server";
import { ICreateItem, IUpdateItem, IItem } from "@/types/item.types";
import { IServiceResponse } from "@/types/response.types";

// CREATE ITEM
export async function createItem(
  request: ICreateItem,
): Promise<IServiceResponse<IItem>> {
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

    if (!request.list_id || !request.name?.trim()) {
      return {
        success: false,
        message: "List ID and item name are required",
        data: null,
      };
    }

    // Verify that the list belongs to the user
    const { data: list, error: listError } = await supabase
      .from("lists")
      .select("id")
      .eq("id", request.list_id)
      .eq("user_id", user.id)
      .maybeSingle();

    if (listError) throw listError;

    if (!list) {
      return {
        success: false,
        message: "List not found",
        data: null,
      };
    }

    const { data, error } = await supabase
      .from("items")
      .insert({
        list_id: request.list_id,
        name: request.name.trim(),
        is_completed: false,
      })
      .select()
      .single();

    if (error) throw error;

    return {
      success: true,
      message: "Item created successfully",
      data,
    };
  } catch (error) {
    console.error("Create item error:", error);

    return {
      success: false,
      message: "Unable to create item",
      data: null,
    };
  }
}

// GET ITEMS BY LIST
export async function getListItems(
  listId: string,
): Promise<IServiceResponse<IItem[]>> {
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

    if (!listId) {
      return {
        success: false,
        message: "List ID is required",
        data: null,
      };
    }

    // Verify ownership of the list
    const { data: list, error: listError } = await supabase
      .from("lists")
      .select("id")
      .eq("id", listId)
      .eq("user_id", user.id)
      .maybeSingle();

    if (listError) throw listError;

    if (!list) {
      return {
        success: false,
        message: "List not found",
        data: null,
      };
    }

    const { data, error } = await supabase
      .from("items")
      .select("*")
      .eq("list_id", listId)
      .order("created_at", { ascending: false });

    if (error) throw error;

    return {
      success: true,
      message: "Items retrieved successfully",
      data,
    };
  } catch (error) {
    console.error("Get items error:", error);

    return {
      success: false,
      message: "Unable to retrieve items",
      data: null,
    };
  }
}

// UPDATE ITEM
export async function updateItem(
  request: IUpdateItem,
): Promise<IServiceResponse<IItem>> {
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

    if (!request.id || !request.list_id) {
      return {
        success: false,
        message: "Item ID and list ID are required",
        data: null,
      };
    }

    const updates: {
      name?: string;
      is_completed?: boolean;
      description?: string;
      updated_at: string;
    } = {
      updated_at: new Date().toISOString(),
    };

    if (request.name !== undefined) {
      if (!request.name.trim()) {
        return {
          success: false,
          message: "Item name cannot be empty",
          data: null,
        };
      }

      updates.name = request.name.trim();
    }

    if (request.is_completed !== undefined) {
      updates.is_completed = request.is_completed;
    }

    if (
      request.name === undefined &&
      request.is_completed === undefined &&
      request.description
    ) {
      return {
        success: false,
        message: "No update fields provided",
        data: null,
      };
    }

    // Update only an item belonging to the user's list
    const { data, error } = await supabase
      .from("items")
      .update(updates)
      .eq("id", request.id)
      .eq("list_id", request.list_id)
      .select(
        `
                *,
                lists!inner(user_id)
            `,
      )
      .eq("lists.user_id", user.id)
      .maybeSingle();

    if (error) {
      console.error(`An error updating item ${request.id}`);
      throw error;
    }

    if (!data) {
      return {
        success: false,
        message: "Item not found",
        data: null,
      };
    }

    // Remove the joined parent-list property from the response
    const { lists, ...item } = data;

    return {
      success: true,
      message: "Item updated successfully",
      data: item as IItem,
    };
  } catch (error) {
    console.error("Update item error:", error);

    return {
      success: false,
      message: "Unable to update item",
      data: null,
    };
  }
}

// DELETE ITEM
export async function deleteItem(
  id: string,
  listId: string,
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

    if (!id || !listId) {
      return {
        success: false,
        message: "Item ID and list ID are required",
        data: null,
      };
    }

    const { data, error } = await supabase
      .from("items")
      .delete()
      .eq("id", id)
      .eq("list_id", listId)
      .select(
        `
                id,
                lists!inner(user_id)
            `,
      )
      .eq("lists.user_id", user.id)
      .maybeSingle();

    if (error) throw error;

    if (!data) {
      return {
        success: false,
        message: "Item not found",
        data: null,
      };
    }

    return {
      success: true,
      message: "Item deleted successfully",
      data: true,
    };
  } catch (error) {
    console.error("Delete item error:", error);

    return {
      success: false,
      message: "Unable to delete item",
      data: null,
    };
  }
}
