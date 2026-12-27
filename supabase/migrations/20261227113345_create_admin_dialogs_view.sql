-- Список диалогов для админки: по строке на чат с последним сообщением и собеседником.
-- Собеседник — автор последнего входящего сообщения в чате.
-- security_invoker: права и RLS проверяются по вызывающей роли, а не по владельцу view.

create view public.admin_dialogs
with (security_invoker = true)
as
select
  last_message.chat_id,
  last_message.role as last_message_role,
  last_message.text as last_message_text,
  last_message.sent_at as last_message_sent_at,
  users.id as user_id,
  users.first_name as user_first_name,
  users.last_name as user_last_name,
  users.username as user_username
from (
  select distinct on (chat_id) chat_id, role, text, sent_at
  from public.messages
  order by chat_id, sent_at desc, id desc
) as last_message
left join lateral (
  select messages.user_id
  from public.messages
  where messages.chat_id = last_message.chat_id
    and messages.role = 'user'
  order by messages.sent_at desc, messages.id desc
  limit 1
) as last_incoming on true
left join public.users on users.id = last_incoming.user_id;

revoke all on table public.admin_dialogs from anon, authenticated, service_role;

grant select on table public.admin_dialogs to service_role;
