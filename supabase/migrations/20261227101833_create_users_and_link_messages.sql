-- Пользователи Telegram хранятся отдельно: PK — стабильный from.id.
-- В журнале остаются ссылки user_id, без повторного хранения имени в каждом сообщении.

create table public.users (
  id bigint primary key,
  first_name text not null,
  last_name text,
  username text,
  updated_at timestamptz not null default now(),
  constraint users_first_name_not_blank check (char_length(first_name) > 0)
);

alter table public.messages
  add column user_id bigint references public.users (id);

alter table public.messages
  drop constraint messages_assistant_has_no_user_name;

alter table public.messages
  drop column from_first_name,
  drop column from_last_name,
  drop column from_username;

alter table public.messages
  add constraint messages_author_matches_role check (
    (role = 'user' and user_id is not null)
    or (role = 'assistant' and user_id is null)
  );

create index messages_user_id_idx on public.messages (user_id);

alter table public.users enable row level security;

revoke all on table public.users from anon, authenticated, service_role;

grant select, insert, update on table public.users to service_role;
