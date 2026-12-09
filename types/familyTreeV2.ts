// V2 Family Tree API Types

export type MemberRole = "ROOT" | "CHILD" | "SPOUSE";

export interface TreeMember {
  id: number;
  tree_id: number;
  parent_id: number | null;
  /** The child's other parent (which spouse) — null when unknown / single parent. */
  other_parent_id?: number | null;
  level: number;
  full_name: string;
  gender: string;
  /** Free-text description of the person. */
  about?: string | null;
  created_at: string;
  role: MemberRole;
}

export interface SpouseRelation {
  id: number;
  member_id: number;
  spouse_id: number;
  /** 1st, 2nd, 3rd marriage from member_id's side. */
  marriage_order?: number;
  status?: "current" | "former";
}

export interface FamilyTreeData {
  tree_id: number;
  members: TreeMember[];
  spouses: SpouseRelation[];
}

export interface FamilyTree {
  id: number;
  user_id: number;
  tree_name: string;
  created_at: string;
}

// API Request types
export interface CreateTreeRequest {
  tree_name: string;
}

export interface AddRootMemberRequest {
  full_name: string;
  gender: string;
  about?: string;
}

export interface AddChildRequest {
  parent_id: number;
  other_parent_id?: number | null;
  full_name: string;
  gender: string;
  about?: string;
}

export interface AddSpouseRequest {
  member_id: number;
  status?: "current" | "former";
  full_name: string;
  gender: string;
  about?: string;
}

// API Response types
export interface CreateTreeResponse {
  success: boolean;
  message: string;
  data: {
    tree_id: number;
    tree_name: string;
  };
}

export interface UpdateMarriageRequest {
  member_id: number;
  spouse_id: number;
  status: "current" | "former";
}

export interface AddRootMemberResponse {
  message: string;
  member_id: number;
  tree_id: number;
}

export interface AddChildResponse {
  message: string;
  member_id: number;
  tree_id: number;
}

export interface AddSpouseResponse {
  message: string;
  spouse_id: number;
  tree_id: number;
}

export interface GetTreesResponse {
  data: FamilyTree[];
}
