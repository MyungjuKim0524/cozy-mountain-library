-- Cozy Mountain Library | Supabase PostgreSQL schema
-- Fresh database installation (not an in-place migration).
-- Run once in Supabase SQL Editor as the database owner.
-- Phase 1 MVP + Phase 2 friend seats; the post_it_reports table is an intentional security addition.
-- Dates denoting a user's study day use Asia/Seoul. No payments or paid Supabase services required.

BEGIN;

-- 1. Tables and constraints ---------------------------------------------------
-- gen_random_uuid() is built into supported PostgreSQL versions; no uuid-ossp required.
CREATE TABLE public.profiles (
    id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    nickname varchar(20) NOT NULL DEFAULT '열공하는 댕댕이'
        CHECK (length(btrim(nickname)) BETWEEN 1 AND 20),
    character_id varchar(30) NOT NULL DEFAULT 'beige-dog'
        CHECK (character_id IN ('beige-dog','dark-cat','beanie-wolf',
                               'cream-dog','white-fox','cheese-cat')),
    today_goal varchar(60) NOT NULL DEFAULT '오늘도 차근차근 집중하기!',
    invite_code varchar(12) NOT NULL UNIQUE
        DEFAULT upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 12)),
    acorns integer NOT NULL DEFAULT 30 CHECK (acorns >= 0),
    streak_days integer NOT NULL DEFAULT 0 CHECK (streak_days >= 0),
    last_attendance_date date,
    librarian_affinity integer NOT NULL DEFAULT 0 CHECK (librarian_affinity >= 0),
    desk_layout jsonb NOT NULL DEFAULT
        '{"lamp":"lamp_green","slot_left":null,"slot_right":null}'::jsonb,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT profiles_desk_layout_object CHECK (jsonb_typeof(desk_layout) = 'object')
);

CREATE TABLE public.subjects (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    name varchar(30) NOT NULL CHECK (length(btrim(name)) > 0),
    color_hex varchar(7) NOT NULL DEFAULT '#F59E0B'
        CHECK (color_hex ~ '^#[0-9A-Fa-f]{6}$'),
    is_archived boolean NOT NULL DEFAULT false,
    created_at timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT subjects_user_id_id_unique UNIQUE (user_id, id)
);

CREATE TABLE public.todos (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    subject_id uuid,
    title varchar(100) NOT NULL CHECK (length(btrim(title)) > 0),
    is_completed boolean NOT NULL DEFAULT false,
    target_date date NOT NULL DEFAULT ((now() AT TIME ZONE 'Asia/Seoul')::date),
    completed_at timestamptz,
    created_at timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT todos_subject_owner_fk FOREIGN KEY (user_id, subject_id)
        REFERENCES public.subjects(user_id, id) ON DELETE SET NULL (subject_id)
);

CREATE TABLE public.study_sessions (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    subject_id uuid,
    duration_minutes integer NOT NULL CHECK (duration_minutes BETWEEN 1 AND 180),
    earned_acorns integer NOT NULL DEFAULT 0 CHECK (earned_acorns >= 0),
    study_date date NOT NULL DEFAULT ((now() AT TIME ZONE 'Asia/Seoul')::date),
    created_at timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT sessions_subject_owner_fk FOREIGN KEY (user_id, subject_id)
        REFERENCES public.subjects(user_id, id) ON DELETE SET NULL (subject_id)
);

CREATE TABLE public.shop_items (
    id varchar(40) PRIMARY KEY,
    name varchar(40) NOT NULL,
    description varchar(120) NOT NULL,
    slot_type varchar(20) NOT NULL CHECK (slot_type IN ('lamp','slot_left','slot_right')),
    price_acorns integer NOT NULL DEFAULT 0 CHECK (price_acorns >= 0),
    is_librarian_gift boolean NOT NULL DEFAULT false,
    required_affinity integer NOT NULL DEFAULT 0 CHECK (required_affinity >= 0),
    model_key varchar(40) NOT NULL,
    CONSTRAINT shop_gift_rules CHECK (
        (is_librarian_gift AND price_acorns = 0 AND required_affinity > 0)
        OR (NOT is_librarian_gift AND required_affinity = 0)
    )
);

CREATE TABLE public.user_items (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    item_id varchar(40) NOT NULL REFERENCES public.shop_items(id) ON DELETE RESTRICT,
    acquired_at timestamptz NOT NULL DEFAULT now(),
    UNIQUE (user_id, item_id)
);

CREATE TABLE public.post_its (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    author_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    content varchar(50) NOT NULL CHECK (length(btrim(content)) BETWEEN 2 AND 50),
    color_theme varchar(15) NOT NULL DEFAULT 'yellow'
        CHECK (color_theme IN ('yellow','pink','mint','cream')),
    report_count integer NOT NULL DEFAULT 0 CHECK (report_count >= 0),
    is_hidden boolean NOT NULL DEFAULT false,
    written_date date NOT NULL DEFAULT ((now() AT TIME ZONE 'Asia/Seoul')::date),
    created_at timestamptz NOT NULL DEFAULT now(),
    UNIQUE (author_id, written_date)
);

-- This table prevents the same account from reporting the same note repeatedly.
CREATE TABLE public.post_it_reports (
    post_it_id uuid NOT NULL REFERENCES public.post_its(id) ON DELETE CASCADE,
    reporter_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    created_at timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (post_it_id, reporter_id)
);

CREATE TABLE public.friend_seats (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    friend_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    seat_index integer NOT NULL CHECK (seat_index BETWEEN 1 AND 5),
    created_at timestamptz NOT NULL DEFAULT now(),
    UNIQUE (user_id, friend_id),
    UNIQUE (user_id, seat_index),
    CHECK (user_id <> friend_id)
);

CREATE INDEX idx_subjects_user ON public.subjects(user_id);
CREATE INDEX idx_todos_user_date ON public.todos(user_id, target_date);
CREATE INDEX idx_todos_user_subject ON public.todos(user_id, subject_id);
CREATE INDEX idx_sessions_user_date ON public.study_sessions(user_id, study_date);
CREATE INDEX idx_sessions_user_subject ON public.study_sessions(user_id, subject_id);
CREATE INDEX idx_post_its_visible ON public.post_its(created_at DESC) WHERE is_hidden = false;
CREATE INDEX idx_friend_seats_friend ON public.friend_seats(friend_id);
CREATE INDEX idx_post_it_reports_reporter ON public.post_it_reports(reporter_id);

-- 2. Seed BEFORE the auth signup trigger ------------------------------------
INSERT INTO public.shop_items
    (id, name, description, slot_type, price_acorns, is_librarian_gift, required_affinity, model_key)
VALUES
    ('lamp_green','클래식 녹색 스탠드','산장 도서관의 기본 빈티지 은행가 램프입니다.','lamp',0,false,0,'lamp_green'),
    ('lamp_amber','따뜻한 호박빛 스탠드','해 질 녘 노을처럼 포근한 빛을 내는 스탠드입니다.','lamp',80,false,0,'lamp_amber'),
    ('mug_cocoa','마시멜로 핫코코아','모락모락 김이 피어오르는 달콤한 코코아 머그컵입니다.','slot_left',50,false,0,'mug_cocoa'),
    ('plant_succulent','토분 미니 다육이','초록빛으로 책상을 꾸미는 작은 화분입니다.','slot_right',60,false,0,'plant_succulent'),
    ('book_stack_mini','가죽 양장본 책더미','지적인 분위기를 더해주는 미니 백과사전 세트입니다.','slot_right',90,false,0,'book_stack_mini'),
    ('gift_latte_bear','사서 특제 곰돌이 라떼','사서 친밀도 30점 달성 기념 선물입니다.','slot_left',0,true,30,'gift_latte_bear'),
    ('gift_snowglobe','산장 미니 스노우볼','사서 친밀도 70점 달성 기념 선물입니다.','slot_right',0,true,70,'gift_snowglobe');

-- 3. Signup trigger and metadata timestamps ----------------------------------
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
    INSERT INTO public.profiles (id, nickname)
    VALUES (NEW.id,
            coalesce(nullif(left(btrim(NEW.raw_user_meta_data->>'nickname'), 20), ''),
                     '열공하는 친구'));

    INSERT INTO public.subjects (user_id, name, color_hex) VALUES
        (NEW.id, '전공 / 직무 공부', '#F59E0B'),
        (NEW.id, '코딩 & 실습', '#10B981'),
        (NEW.id, '자격증 & 어학', '#6366F1');

    INSERT INTO public.user_items (user_id, item_id) VALUES (NEW.id, 'lamp_green');
    RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

CREATE OR REPLACE FUNCTION public.set_profile_updated_at()
RETURNS trigger LANGUAGE plpgsql SET search_path = '' AS $$
BEGIN
    NEW.updated_at := now();
    RETURN NEW;
END;
$$;

CREATE TRIGGER on_profile_updated
BEFORE UPDATE ON public.profiles
FOR EACH ROW EXECUTE FUNCTION public.set_profile_updated_at();

-- Keep completion timestamps consistent even when the client toggles a todo.
CREATE OR REPLACE FUNCTION public.sync_todo_completed_at()
RETURNS trigger LANGUAGE plpgsql SET search_path = '' AS $$
BEGIN
    IF TG_OP = 'INSERT' THEN
        NEW.completed_at := CASE WHEN NEW.is_completed THEN now() ELSE NULL END;
    ELSIF NEW.is_completed IS DISTINCT FROM OLD.is_completed THEN
        NEW.completed_at := CASE WHEN NEW.is_completed THEN now() ELSE NULL END;
    END IF;
    RETURN NEW;
END;
$$;

CREATE TRIGGER on_todo_completion_changed
BEFORE INSERT OR UPDATE ON public.todos
FOR EACH ROW EXECUTE FUNCTION public.sync_todo_completed_at();

-- 4. Row Level Security ------------------------------------------------------
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subjects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.todos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.study_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.shop_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.post_its ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.post_it_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.friend_seats ENABLE ROW LEVEL SECURITY;

-- Revoke Supabase default automatic public-table grants; re-grant only needed columns.
REVOKE ALL ON TABLE
    public.profiles, public.subjects, public.todos, public.study_sessions,
    public.shop_items, public.user_items, public.post_its,
    public.post_it_reports, public.friend_seats
FROM PUBLIC, anon, authenticated;

GRANT SELECT ON public.profiles TO authenticated;
GRANT UPDATE (nickname, character_id, today_goal) ON public.profiles TO authenticated;
CREATE POLICY profiles_select_self ON public.profiles FOR SELECT TO authenticated
    USING ((SELECT auth.uid()) = id);
CREATE POLICY profiles_update_self ON public.profiles FOR UPDATE TO authenticated
    USING ((SELECT auth.uid()) = id) WITH CHECK ((SELECT auth.uid()) = id);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.subjects TO authenticated;
CREATE POLICY subjects_select_self ON public.subjects FOR SELECT TO authenticated
    USING ((SELECT auth.uid()) = user_id);
CREATE POLICY subjects_insert_self ON public.subjects FOR INSERT TO authenticated
    WITH CHECK ((SELECT auth.uid()) = user_id);
CREATE POLICY subjects_update_self ON public.subjects FOR UPDATE TO authenticated
    USING ((SELECT auth.uid()) = user_id) WITH CHECK ((SELECT auth.uid()) = user_id);
CREATE POLICY subjects_delete_self ON public.subjects FOR DELETE TO authenticated
    USING ((SELECT auth.uid()) = user_id);

-- Do not let the browser change ownership or reward timestamps via arbitrary updates.
GRANT SELECT ON public.todos TO authenticated;
GRANT INSERT (user_id, subject_id, title, target_date) ON public.todos TO authenticated;
GRANT UPDATE (subject_id, title, is_completed, target_date) ON public.todos TO authenticated;
GRANT DELETE ON public.todos TO authenticated;
CREATE POLICY todos_select_self ON public.todos FOR SELECT TO authenticated
    USING ((SELECT auth.uid()) = user_id);
CREATE POLICY todos_insert_self ON public.todos FOR INSERT TO authenticated
    WITH CHECK ((SELECT auth.uid()) = user_id);
CREATE POLICY todos_update_self ON public.todos FOR UPDATE TO authenticated
    USING ((SELECT auth.uid()) = user_id) WITH CHECK ((SELECT auth.uid()) = user_id);
CREATE POLICY todos_delete_self ON public.todos FOR DELETE TO authenticated
    USING ((SELECT auth.uid()) = user_id);

-- Browser is read-only for sessions/rewards. A trusted backend records completed sessions.
GRANT SELECT ON public.study_sessions TO authenticated;
CREATE POLICY study_sessions_select_self ON public.study_sessions FOR SELECT TO authenticated
    USING ((SELECT auth.uid()) = user_id);

GRANT SELECT ON public.shop_items TO authenticated;
CREATE POLICY shop_items_select ON public.shop_items FOR SELECT TO authenticated USING (true);

GRANT SELECT ON public.user_items TO authenticated;
CREATE POLICY user_items_select_self ON public.user_items FOR SELECT TO authenticated
    USING ((SELECT auth.uid()) = user_id);

-- Hide author_id and moderation fields via SQL column privileges (not only UI).
GRANT SELECT (id, content, color_theme, written_date, created_at)
    ON public.post_its TO authenticated;
GRANT INSERT (author_id, content, color_theme) ON public.post_its TO authenticated;
CREATE POLICY post_its_read_visible ON public.post_its FOR SELECT TO authenticated
    USING (is_hidden = false);
CREATE POLICY post_its_insert_eligible ON public.post_its FOR INSERT TO authenticated
    WITH CHECK (
        (SELECT auth.uid()) = author_id
        AND written_date = ((now() AT TIME ZONE 'Asia/Seoul')::date)
        AND report_count = 0 AND is_hidden = false
        AND EXISTS (
            SELECT 1 FROM public.study_sessions s
            WHERE s.user_id = (SELECT auth.uid())
        )
    );
-- No direct report table access, no direct post-it UPDATE/DELETE grants.

GRANT SELECT, INSERT, UPDATE, DELETE ON public.friend_seats TO authenticated;
CREATE POLICY friend_seats_select_self ON public.friend_seats FOR SELECT TO authenticated
    USING ((SELECT auth.uid()) = user_id);
CREATE POLICY friend_seats_insert_self ON public.friend_seats FOR INSERT TO authenticated
    WITH CHECK ((SELECT auth.uid()) = user_id);
CREATE POLICY friend_seats_update_self ON public.friend_seats FOR UPDATE TO authenticated
    USING ((SELECT auth.uid()) = user_id) WITH CHECK ((SELECT auth.uid()) = user_id);
CREATE POLICY friend_seats_delete_self ON public.friend_seats FOR DELETE TO authenticated
    USING ((SELECT auth.uid()) = user_id);

-- 5. Controlled RPCs ---------------------------------------------------------
-- Security definer functions run with elevated permissions: narrow the EXECUTE grants.
-- Use explicit schema-qualified names and empty search_path throughout.

-- A friend can be found by invite code, without exposing acorns or private profile data.
CREATE OR REPLACE FUNCTION public.lookup_friend(p_invite_code text)
RETURNS TABLE (friend_id uuid, nickname varchar(20), character_id varchar(30), today_goal varchar(60))
LANGUAGE sql SECURITY DEFINER SET search_path = '' STABLE AS $$
    SELECT p.id, p.nickname, p.character_id, p.today_goal
    FROM public.profiles p
    WHERE p.invite_code = upper(btrim(p_invite_code))
      AND p.id <> (SELECT auth.uid())
      AND (SELECT auth.uid()) IS NOT NULL
    LIMIT 1;
$$;

-- Resolve the 5 placed friend characters without granting global profile SELECT.
CREATE OR REPLACE FUNCTION public.get_friend_seat_details()
RETURNS TABLE (seat_index integer, friend_id uuid, nickname varchar(20), character_id varchar(30), today_goal varchar(60))
LANGUAGE sql SECURITY DEFINER SET search_path = '' STABLE AS $$
    SELECT fs.seat_index, p.id, p.nickname, p.character_id, p.today_goal
    FROM public.friend_seats fs
    JOIN public.profiles p ON p.id = fs.friend_id
    WHERE fs.user_id = (SELECT auth.uid())
    ORDER BY fs.seat_index;
$$;

-- Daily stamp: server-side once per KST date; 10 affinity per day, item gift thresholds.
CREATE OR REPLACE FUNCTION public.claim_daily_attendance()
RETURNS TABLE (claimed boolean, current_streak integer, current_affinity integer)
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
    v_user uuid := auth.uid();
    v_today date := (now() AT TIME ZONE 'Asia/Seoul')::date;
    v_last date;
    v_streak integer;
    v_affinity integer;
BEGIN
    IF v_user IS NULL THEN
        RAISE EXCEPTION 'Authentication required';
    END IF;
    SELECT p.last_attendance_date, p.streak_days, p.librarian_affinity
    INTO v_last, v_streak, v_affinity
    FROM public.profiles p WHERE p.id = v_user FOR UPDATE;
    IF NOT FOUND THEN RAISE EXCEPTION 'Profile not found'; END IF;
    IF v_last = v_today THEN
        RETURN QUERY SELECT false, v_streak, v_affinity;
        RETURN;
    END IF;
    v_streak := CASE WHEN v_last = v_today - 1 THEN v_streak + 1 ELSE 1 END;
    v_affinity := v_affinity + 10;
    UPDATE public.profiles
       SET last_attendance_date = v_today,
           streak_days = v_streak,
           librarian_affinity = v_affinity
     WHERE id = v_user;
    INSERT INTO public.user_items(user_id, item_id)
    SELECT v_user, i.id FROM public.shop_items i
    WHERE i.is_librarian_gift = true AND i.required_affinity <= v_affinity
    ON CONFLICT (user_id, item_id) DO NOTHING;
    RETURN QUERY SELECT true, v_streak, v_affinity;
END;
$$;

-- Atomic purchase; prevent client-side coin changes and duplicate purchases.
CREATE OR REPLACE FUNCTION public.purchase_shop_item(p_item_id varchar)
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
    v_user uuid := auth.uid();
    v_price integer;
    v_balance integer;
    v_item_id uuid;
BEGIN
    IF v_user IS NULL THEN RAISE EXCEPTION 'Authentication required'; END IF;
    SELECT price_acorns INTO v_price FROM public.shop_items
    WHERE id = p_item_id AND is_librarian_gift = false;
    IF NOT FOUND THEN RAISE EXCEPTION 'Item unavailable for purchase'; END IF;

    SELECT acorns INTO v_balance FROM public.profiles WHERE id = v_user FOR UPDATE;
    IF NOT FOUND THEN RAISE EXCEPTION 'Profile not found'; END IF;
    IF EXISTS (SELECT 1 FROM public.user_items WHERE user_id = v_user AND item_id = p_item_id)
    THEN RAISE EXCEPTION 'Item already owned'; END IF;
    IF v_balance < v_price THEN RAISE EXCEPTION 'Insufficient acorns'; END IF;

    UPDATE public.profiles SET acorns = acorns - v_price WHERE id = v_user;
    INSERT INTO public.user_items(user_id, item_id) VALUES (v_user, p_item_id)
    RETURNING id INTO v_item_id;
    RETURN v_item_id;
END;
$$;

-- Equip only owned items matching a desk slot. NULL removes non-lamp decorations.
CREATE OR REPLACE FUNCTION public.equip_desk_item(p_slot text, p_item_id varchar DEFAULT NULL)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
    v_user uuid := auth.uid();
    v_layout jsonb;
BEGIN
    IF v_user IS NULL THEN RAISE EXCEPTION 'Authentication required'; END IF;
    IF p_slot NOT IN ('lamp', 'slot_left', 'slot_right') OR p_slot IS NULL THEN
        RAISE EXCEPTION 'Invalid desk slot';
    END IF;
    IF p_item_id IS NULL AND p_slot = 'lamp' THEN
        RAISE EXCEPTION 'A desk lamp must remain equipped';
    END IF;
    IF p_item_id IS NOT NULL AND NOT EXISTS (
        SELECT 1 FROM public.user_items ui
        JOIN public.shop_items si ON si.id = ui.item_id
        WHERE ui.user_id = v_user AND ui.item_id = p_item_id AND si.slot_type = p_slot
    ) THEN RAISE EXCEPTION 'Item not owned or incompatible with slot'; END IF;

    UPDATE public.profiles
       SET desk_layout = jsonb_set(
           desk_layout, ARRAY[p_slot],
           CASE WHEN p_item_id IS NULL THEN 'null'::jsonb ELSE to_jsonb(p_item_id::text) END,
           true
       )
     WHERE id = v_user RETURNING desk_layout INTO v_layout;
    IF NOT FOUND THEN RAISE EXCEPTION 'Profile not found'; END IF;
    RETURN v_layout;
END;
$$;

-- One distinct report per user/post; hide automatically after three unique reports.
CREATE OR REPLACE FUNCTION public.report_post_it(p_post_it_id uuid)
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
    v_user uuid := auth.uid();
    v_author uuid;
    v_added integer;
BEGIN
    IF v_user IS NULL THEN RAISE EXCEPTION 'Authentication required'; END IF;
    SELECT author_id INTO v_author FROM public.post_its
     WHERE id = p_post_it_id AND is_hidden = false FOR UPDATE;
    IF NOT FOUND THEN RAISE EXCEPTION 'Post-it not found or hidden'; END IF;
    IF v_author = v_user THEN RAISE EXCEPTION 'Cannot report own post'; END IF;

    INSERT INTO public.post_it_reports(post_it_id, reporter_id)
        VALUES(p_post_it_id, v_user)
        ON CONFLICT (post_it_id, reporter_id) DO NOTHING;
    GET DIAGNOSTICS v_added = ROW_COUNT;
    IF v_added = 0 THEN RETURN false; END IF;

    UPDATE public.post_its
       SET report_count = report_count + 1,
           is_hidden = (report_count + 1 >= 3)
     WHERE id = p_post_it_id;
    RETURN true;
END;
$$;

-- Trusted backend ONLY. Browser can read but cannot forge completed sessions or coins.
-- The backend must verify an actual session completed before invoking this RPC.
CREATE OR REPLACE FUNCTION public.record_completed_study_session(
    p_user_id uuid,
    p_subject_id uuid,
    p_duration_minutes integer,
    p_earned_acorns integer DEFAULT 10
)
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE v_session_id uuid;
BEGIN
    IF p_duration_minutes IS NULL OR p_duration_minutes NOT BETWEEN 1 AND 180 THEN
        RAISE EXCEPTION 'Invalid completed duration';
    END IF;
    IF p_earned_acorns IS NULL OR p_earned_acorns NOT BETWEEN 0 AND 50 THEN
        RAISE EXCEPTION 'Invalid earned acorns';
    END IF;
    IF p_subject_id IS NOT NULL AND NOT EXISTS (
        SELECT 1 FROM public.subjects WHERE id = p_subject_id AND user_id = p_user_id
    ) THEN RAISE EXCEPTION 'Subject belongs to another user'; END IF;

    -- The update locks the profile and ensures the user exists.
    UPDATE public.profiles SET acorns = acorns + p_earned_acorns WHERE id = p_user_id;
    IF NOT FOUND THEN RAISE EXCEPTION 'Profile not found'; END IF;

    INSERT INTO public.study_sessions(user_id, subject_id, duration_minutes, earned_acorns)
    VALUES(p_user_id, p_subject_id, p_duration_minutes, p_earned_acorns)
    RETURNING id INTO v_session_id;
    RETURN v_session_id;
END;
$$;

-- 6. Explicit RPC EXECUTE rights ---------------------------------------------
REVOKE ALL ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.set_profile_updated_at() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.sync_todo_completed_at() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.lookup_friend(text) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.get_friend_seat_details() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.claim_daily_attendance() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.purchase_shop_item(varchar) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.equip_desk_item(text, varchar) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.report_post_it(uuid) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.record_completed_study_session(uuid, uuid, integer, integer)
    FROM PUBLIC, anon, authenticated;

GRANT EXECUTE ON FUNCTION public.lookup_friend(text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_friend_seat_details() TO authenticated;
GRANT EXECUTE ON FUNCTION public.claim_daily_attendance() TO authenticated;
GRANT EXECUTE ON FUNCTION public.purchase_shop_item(varchar) TO authenticated;
GRANT EXECUTE ON FUNCTION public.equip_desk_item(text, varchar) TO authenticated;
GRANT EXECUTE ON FUNCTION public.report_post_it(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.record_completed_study_session(uuid, uuid, integer, integer)
    TO service_role;

COMMIT;

-- IMPORTANT INTEGRATION NOTES
-- * Intended for a new Supabase project; existing schemas need a separate migration.
-- * Only a trusted backend (Supabase Edge Function using server-only service role key)
--   can call record_completed_study_session. The browser must NEVER have a service role key.
-- * Even this RPC does not prove elapsed study time: implement trusted session start/end
--   verification or another server-side anti-abuse mechanism before granting coins.
-- * Completing a todo / stretching does NOT yet award coins: add separate verified RPCs
--   to implement those rewards. Do not directly grant UPDATE on profiles.acorns.
-- * Post-it word filtering must run through a moderated backend flow; this schema only
--   implements length, once/day, one-session eligibility and 3-distinct-report hiding.
-- * Friend-code lookups should be rate limited at the server/API layer against enumeration.
-- * The original ERD's 8 public app tables are preserved; post_it_reports is the 9th.
--   Supabase-managed auth.users is separate from these application tables.
-- * Existing users in auth.users before this SQL are NOT automatically backfilled.
-- * Deleting a subject sets the linked todos/study_sessions subject_id to NULL;
--   archiving is usually preferable to preserve category history.
-- * The post_it author_id is hidden from normal authenticated column SELECT, but privileged
--   backend operators can access it for moderation.
