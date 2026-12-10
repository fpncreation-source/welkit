-- Fase sem pagamento online: o administrador da plataforma (public.app_admins, mesmo do Visit-amontada)
-- ativa planos e estende testes pelo painel /admin do Welkit.

create or replace function public.welkit_admin_companies()
returns jsonb language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_app_admin() then raise exception 'Acesso restrito ao administrador.' using errcode = '42501'; end if;
  return coalesce((
    select jsonb_agg(jsonb_build_object(
      'id', c.id, 'name', c.name, 'created_at', c.created_at, 'trial_ends_at', c.trial_ends_at,
      'plan_key', c.plan_key, 'modality', c.modality, 'subscription_status', c.subscription_status,
      'guides', (select count(*) from welkit_guides g where g.company_id = c.id),
      'published', (select count(*) from welkit_guides g where g.company_id = c.id and g.status = 'published'),
      'owner_email', (select u.email from welkit_company_members m join auth.users u on u.id = m.user_id
                      where m.company_id = c.id order by m.created_at limit 1),
      'contact', c.contact
    ) order by c.created_at desc)
    from welkit_companies c), '[]'::jsonb);
end $$;

create or replace function public.welkit_admin_set_plan(p_company uuid, p_plan text, p_modality text, p_status text)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.is_app_admin() then raise exception 'Acesso restrito ao administrador.' using errcode = '42501'; end if;
  if p_plan is not null and not exists (select 1 from welkit_plans where key = p_plan) then
    raise exception 'Plano inválido.' using errcode = '22023';
  end if;
  if p_modality is not null and p_modality not in ('pdf','online') then
    raise exception 'Modalidade inválida.' using errcode = '22023';
  end if;
  perform set_config('welkit.billing', 'on', true);
  update welkit_companies set plan_key = p_plan, modality = p_modality,
    subscription_status = case when p_plan is null then null else coalesce(p_status, 'active') end
  where id = p_company;
  if not found then raise exception 'Empresa não encontrada.' using errcode = 'P0002'; end if;
end $$;

create or replace function public.welkit_admin_extend_trial(p_company uuid, p_days int)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.is_app_admin() then raise exception 'Acesso restrito ao administrador.' using errcode = '42501'; end if;
  if p_days is null or p_days < 1 or p_days > 365 then raise exception 'Dias entre 1 e 365.' using errcode = '22023'; end if;
  perform set_config('welkit.billing', 'on', true);
  update welkit_companies set trial_ends_at = greatest(trial_ends_at, now()) + make_interval(days => p_days)
  where id = p_company;
  if not found then raise exception 'Empresa não encontrada.' using errcode = 'P0002'; end if;
end $$;

revoke execute on function public.welkit_admin_companies(), public.welkit_admin_set_plan(uuid, text, text, text),
  public.welkit_admin_extend_trial(uuid, int) from public, anon;
grant execute on function public.welkit_admin_companies(), public.welkit_admin_set_plan(uuid, text, text, text),
  public.welkit_admin_extend_trial(uuid, int) to authenticated;
