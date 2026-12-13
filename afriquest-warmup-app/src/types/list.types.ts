import { IItem } from "./item.types";

export interface IList {
  id: string;
  user_id: string;
  name: string;
  open_count: string;
  items_count: string;
  items: IItem;
  created_at: string;
  updated_at: string;
}

export interface ICreateList {
  name: string;
  description: string;
}

export interface IUpdateList {
  id: string;
  name?: string;
  description?: string;
}
