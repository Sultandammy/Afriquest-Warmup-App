import { UUID } from "crypto";

export interface IItem {
  id: UUID;
  list_id: string;
  name: string;
  description: string;
  is_completed: boolean;
  created_at: string;
  updated_at: string;
}
export interface ICreateItem {
  list_id: string;
  name: string;
  description: string;
}

export interface IUpdateItem {
  id: string;
  name?: string;
  description?: string;
  is_completed?: boolean;
  list_id: string;
}
