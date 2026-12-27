-- Журнал переписки бота: входящие текстовые сообщения и ответы бота.
-- Повторная доставка того же сообщения Telegram отсекается уникальностью
-- (chat_id, telegram_message_id): message_id уникален внутри чата.

create table public.messages (
  id bigint generated always as identity primary key,
  chat_id bigint not null,
  telegram_message_id bigint not null,
  role text not null,
  text text not null,
  sent_at timestamptz not null,
  from_first_name text,
  from_last_name text,
  from_username text,
  constraint messages_role_check check (role in ('user', 'assistant')),
  constraint messages_text_not_blank check (char_length(text) > 0),
  constraint messages_assistant_has_no_user_name check (
    role = 'user'
    or (
      from_first_name is null
      and from_last_name is null
      and from_username is null
    )
  ),
  constraint messages_chat_telegram_message_key unique (chat_id, telegram_message_id)
);

create index messages_chat_id_sent_at_idx on public.messages (chat_id, sent_at desc, id desc);
create index messages_sent_at_idx on public.messages (sent_at desc, id desc);

alter table public.messages enable row level security;

revoke all on table public.messages from anon, authenticated, service_role;
revoke all on sequence public.messages_id_seq from anon, authenticated, service_role;

grant select, insert on table public.messages to service_role;
grant usage, select on sequence public.messages_id_seq to service_role;
