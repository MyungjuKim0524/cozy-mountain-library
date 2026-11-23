export type CharacterId = "beige-dog" | "dark-cat" | "beanie-wolf" | "cream-dog" | "white-fox" | "cheese-cat";
export type DeskSlot = "lamp" | "slot_left" | "slot_right";
export type PostItColor = "yellow" | "pink" | "mint" | "cream";

export interface DeskLayout { lamp: string | null; slot_left: string | null; slot_right: string | null }
export interface Profile { id: string; nickname: string; character_id: CharacterId; today_goal: string; invite_code: string; acorns: number; streak_days: number; last_attendance_date: string | null; librarian_affinity: number; desk_layout: DeskLayout; created_at: string; updated_at: string }
export interface Subject { id: string; user_id: string; name: string; color_hex: string; is_archived: boolean; created_at: string }
export interface Todo { id: string; user_id: string; subject_id: string | null; title: string; is_completed: boolean; target_date: string; completed_at: string | null; created_at: string }
export interface StudySession { id: string; user_id: string; subject_id: string | null; duration_minutes: number; earned_acorns: number; study_date: string; created_at: string }
export interface ShopItem { id: string; name: string; description: string; slot_type: DeskSlot; price_acorns: number; is_librarian_gift: boolean; required_affinity: number; model_key: string }
export interface UserItem { id: string; user_id: string; item_id: string; acquired_at: string }
export interface PostIt { id: string; content: string; color_theme: PostItColor; written_date: string; created_at: string }
export interface AttendanceResult { claimed: boolean; current_streak: number; current_affinity: number }

export interface Database {
  public: {
    Tables: {
      profiles: { Row: Profile; Insert: Partial<Profile> & Pick<Profile, "id">; Update: Partial<Pick<Profile, "nickname" | "character_id" | "today_goal">>; Relationships: [] };
      subjects: { Row: Subject; Insert: Pick<Subject, "user_id" | "name"> & Partial<Subject>; Update: Partial<Pick<Subject, "name" | "color_hex" | "is_archived">>; Relationships: [] };
      todos: { Row: Todo; Insert: Pick<Todo, "user_id" | "title"> & Partial<Todo>; Update: Partial<Pick<Todo, "subject_id" | "title" | "is_completed" | "target_date">>; Relationships: [] };
      study_sessions: { Row: StudySession; Insert: never; Update: never; Relationships: [] };
      shop_items: { Row: ShopItem; Insert: never; Update: never; Relationships: [] };
      user_items: { Row: UserItem; Insert: never; Update: never; Relationships: [] };
      post_its: { Row: PostIt; Insert: { author_id: string; content: string; color_theme: PostItColor }; Update: never; Relationships: [] };
    };
    Views: Record<string, never>;
    Functions: {
      claim_daily_attendance: { Args: Record<PropertyKey, never>; Returns: AttendanceResult[] };
      purchase_shop_item: { Args: { p_item_id: string }; Returns: string };
      equip_desk_item: { Args: { p_slot: string; p_item_id?: string | null }; Returns: DeskLayout };
      report_post_it: { Args: { p_post_it_id: string }; Returns: boolean };
      record_completed_study_session: { Args: { p_user_id: string; p_subject_id: string | null; p_duration_minutes: number; p_earned_acorns: number }; Returns: string };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
}
