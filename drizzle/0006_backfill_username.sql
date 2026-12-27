-- Admin yang sudah ada memakai bagian depan email internalnya sebagai username.
update public.admins a set username = split_part(u.email, '@', 1)
from neon_auth."user" u
where u.id::text = a.user_id and a.username is null;
