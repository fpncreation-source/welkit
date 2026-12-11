-- Cadastro do Welkit sem confirmação por e-mail, sem mudar a configuração global de Auth
-- (que vale também para Visit-amontada, Hotelapp e AppTour).
-- Só confirma contas criadas pelo formulário do Welkit (metadata welkit_signup), ainda não confirmadas e com menos de 15 minutos.
create or replace function public.welkit_confirm_signup(p_email text)
returns boolean language plpgsql security definer set search_path = public, auth as $$
begin
  update auth.users
     set email_confirmed_at = now()
   where lower(email) = lower(trim(p_email))
     and email_confirmed_at is null
     and coalesce(raw_user_meta_data->>'welkit_signup', '') = 'true'
     and created_at > now() - interval '15 minutes';
  return found;
end $$;
revoke all on function public.welkit_confirm_signup(text) from public;
grant execute on function public.welkit_confirm_signup(text) to anon, authenticated;
