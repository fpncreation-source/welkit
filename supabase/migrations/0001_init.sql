-- Welkit (Guia do Hóspede) — módulo instalado no projeto Supabase compartilhado (Visit-amontada / Hotelapp).
-- Tudo usa o prefixo welkit_ para não colidir com as demais aplicações do mesmo banco.
-- Não há gatilho em auth.users (o login é compartilhado): a empresa é criada no primeiro acesso ao painel.

-- Planos (editáveis no painel do Supabase)
create table public.welkit_plans (
  key text primary key,
  name text not null,
  max_guides int not null,
  price_pdf_cents int not null,
  price_online_cents int not null,
  sort int not null default 0
);
insert into public.welkit_plans (key, name, max_guides, price_pdf_cents, price_online_cents, sort) values
  ('solo',      'Solo',       1,  2900,  4900, 1),
  ('anfitriao', 'Anfitrião',  5,  6900, 11900, 2),
  ('pro',       'Pro',       15, 14900, 24900, 3),
  ('rede',      'Rede',      50, 34900, 54900, 4);
alter table public.welkit_plans enable row level security;
create policy "welkit_plans leitura" on public.welkit_plans for select using (true);

-- Empresas e membros
create table public.welkit_companies (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  logo_url text,
  primary_color text not null default '#1F4E5F',
  secondary_color text not null default '#F4EDE4',
  accent_color text not null default '#E07A5F',
  contact jsonb not null default '{}'::jsonb,
  trial_ends_at timestamptz not null default (now() + interval '1 day'),
  plan_key text references public.welkit_plans(key),
  modality text check (modality in ('pdf','online')),
  subscription_status text,              -- active | pending | past_due | canceled
  mp_preapproval_id text,                -- assinatura no Mercado Pago
  mp_payer_email text,
  created_at timestamptz not null default now()
);

create table public.welkit_company_members (
  company_id uuid not null references public.welkit_companies(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null default 'owner' check (role in ('owner','admin','editor')),
  created_at timestamptz not null default now(),
  primary key (company_id, user_id)
);
create index on public.welkit_company_members(user_id);

-- Guias, seções e itens  (content = {"pt": {...}, "en": {...}, ...})
create table public.welkit_guides (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.welkit_companies(id) on delete cascade,
  slug text not null unique,
  name text not null,
  status text not null default 'draft' check (status in ('draft','published')),
  cover_url text,
  show_logo boolean not null default true,
  show_cover_photo boolean not null default true,
  use_company_colors boolean not null default true,
  primary_color text,
  secondary_color text,
  accent_color text,
  contact jsonb not null default '{}'::jsonb,
  address text,
  maps_url text,
  default_locale text not null default 'pt',
  content jsonb not null default '{}'::jsonb,
  translation_meta jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index on public.welkit_guides(company_id);

create table public.welkit_guide_sections (
  id uuid primary key default gen_random_uuid(),
  guide_id uuid not null references public.welkit_guides(id) on delete cascade,
  kind text not null,
  position int not null default 0,
  icon text,
  visible boolean not null default true,
  image_url text,
  data jsonb not null default '{}'::jsonb,
  content jsonb not null default '{}'::jsonb,
  translation_meta jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index on public.welkit_guide_sections(guide_id, position);

create table public.welkit_section_items (
  id uuid primary key default gen_random_uuid(),
  section_id uuid not null references public.welkit_guide_sections(id) on delete cascade,
  position int not null default 0,
  image_url text,
  phone text,
  url text,
  address text,
  content jsonb not null default '{}'::jsonb,
  translation_meta jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index on public.welkit_section_items(section_id, position);

-- Segredo do servidor (só o hash). Sem políticas: ninguém lê pela API.
create table public.welkit_server_secret (
  id smallint primary key default 1 check (id = 1),
  hash text not null
);
alter table public.welkit_server_secret enable row level security;

-- Regras de acesso
create or replace function public.welkit_is_member(cid uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from welkit_company_members where company_id = cid and user_id = auth.uid());
$$;

create or replace function public.welkit_company_has_paid_plan(cid uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from welkit_companies where id = cid and plan_key is not null
                 and subscription_status in ('active','past_due'));
$$;

create or replace function public.welkit_company_is_active(cid uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from welkit_companies where id = cid and trial_ends_at > now())
      or public.welkit_company_has_paid_plan(cid);
$$;

create or replace function public.welkit_company_guide_limit(cid uuid)
returns int language sql stable security definer set search_path = public as $$
  select case
    when public.welkit_company_has_paid_plan(cid) then (select p.max_guides from welkit_companies c join welkit_plans p on p.key = c.plan_key where c.id = cid)
    when exists (select 1 from welkit_companies where id = cid and trial_ends_at > now()) then 3
    else 0 end;
$$;

create or replace function public.welkit_company_online_enabled(cid uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from welkit_companies where id = cid and trial_ends_at > now())
      or (public.welkit_company_has_paid_plan(cid) and exists (select 1 from welkit_companies where id = cid and modality = 'online'));
$$;

create or replace function public.welkit_guide_company(gid uuid)
returns uuid language sql stable security definer set search_path = public as $$
  select company_id from welkit_guides where id = gid;
$$;

create or replace function public.welkit_section_company(sid uuid)
returns uuid language sql stable security definer set search_path = public as $$
  select g.company_id from welkit_guide_sections s join welkit_guides g on g.id = s.guide_id where s.id = sid;
$$;

create or replace function public.welkit_enforce_guide_limit()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if (select count(*) from welkit_guides where company_id = new.company_id) >= public.welkit_company_guide_limit(new.company_id) then
    raise exception 'GUIDE_LIMIT_REACHED' using errcode = 'P0001';
  end if;
  return new;
end $$;
create trigger welkit_guides_limit before insert on public.welkit_guides
  for each row execute function public.welkit_enforce_guide_limit();

create or replace function public.welkit_touch_updated_at()
returns trigger language plpgsql set search_path = public as $$ begin new.updated_at = now(); return new; end $$;
create trigger welkit_guides_touch before update on public.welkit_guides
  for each row execute function public.welkit_touch_updated_at();

-- Campos de cobrança só mudam pela função do webhook (welkit_mp_sync) ou pelo dono do banco
create or replace function public.welkit_protect_billing_fields()
returns trigger language plpgsql set search_path = public as $$
begin
  if current_setting('welkit.billing', true) = 'on'
     or current_user in ('postgres','supabase_admin','service_role') then
    return new;
  end if;
  new.trial_ends_at := old.trial_ends_at;
  new.plan_key := old.plan_key;
  new.modality := old.modality;
  new.subscription_status := old.subscription_status;
  new.mp_preapproval_id := old.mp_preapproval_id;
  new.mp_payer_email := old.mp_payer_email;
  return new;
end $$;
create trigger welkit_companies_protect before update on public.welkit_companies
  for each row execute function public.welkit_protect_billing_fields();

-- Primeiro acesso: devolve a empresa do usuário, criando-a se não existir.
create or replace function public.welkit_my_company(p_nome text default null)
returns uuid language plpgsql security definer set search_path = public as $$
declare cid uuid; u record;
begin
  if auth.uid() is null then raise exception 'Faça login.' using errcode = '42501'; end if;
  select company_id into cid from welkit_company_members where user_id = auth.uid() order by created_at limit 1;
  if cid is not null then return cid; end if;
  select email, raw_user_meta_data into u from auth.users where id = auth.uid();
  insert into welkit_companies (name, contact)
  values (
    coalesce(nullif(trim(p_nome), ''), nullif(u.raw_user_meta_data->>'company_name', ''), 'Minha hospedagem'),
    jsonb_build_object('name', coalesce(u.raw_user_meta_data->>'full_name', ''), 'email', u.email)
  ) returning id into cid;
  insert into welkit_company_members (company_id, user_id, role) values (cid, auth.uid(), 'owner');
  return cid;
end $$;
revoke all on function public.welkit_my_company(text) from public, anon;
grant execute on function public.welkit_my_company(text) to authenticated;

-- Guia público (para o hóspede): só se publicado e com plano Online ativo (ou no teste)
create or replace function public.welkit_public_guide(p_slug text)
returns jsonb language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'company', to_jsonb(c) - 'mp_preapproval_id' - 'mp_payer_email',
    'guide', to_jsonb(g),
    'sections', coalesce((
      select jsonb_agg(to_jsonb(s) || jsonb_build_object('items', coalesce((
        select jsonb_agg(to_jsonb(i) order by i.position) from welkit_section_items i where i.section_id = s.id), '[]'::jsonb))
        order by s.position)
      from welkit_guide_sections s where s.guide_id = g.id), '[]'::jsonb)
  )
  from welkit_guides g join welkit_companies c on c.id = g.company_id
  where g.slug = p_slug and g.status = 'published' and public.welkit_company_online_enabled(c.id);
$$;
grant execute on function public.welkit_public_guide(text) to anon, authenticated;

create or replace function public.welkit_guide_locale(p_slug text)
returns text language sql stable security definer set search_path = public as $$
  select default_locale from welkit_guides where slug = p_slug;
$$;
grant execute on function public.welkit_guide_locale(text) to anon, authenticated;

-- Webhook do Mercado Pago: o servidor envia o segredo; aqui só se confere o hash.
create or replace function public.welkit_mp_sync(
  p_segredo text, p_company uuid, p_preapproval text, p_status text,
  p_plan text, p_modality text, p_payer_email text
) returns text language plpgsql security definer set search_path = public, extensions as $$
declare atual text; novo_status text;
begin
  if not exists (select 1 from welkit_server_secret where hash = encode(extensions.digest(p_segredo, 'sha256'), 'hex')) then
    raise exception 'Segredo inválido.' using errcode = '42501';
  end if;
  select mp_preapproval_id into atual from welkit_companies where id = p_company;
  if not found then raise exception 'Empresa não encontrada.' using errcode = 'P0002'; end if;
  novo_status := case p_status when 'authorized' then 'active' when 'paused' then 'past_due'
                               when 'cancelled' then 'canceled' else 'pending' end;
  perform set_config('welkit.billing', 'on', true);
  if novo_status = 'active' then
    update welkit_companies set plan_key = p_plan, modality = p_modality, subscription_status = 'active',
      mp_preapproval_id = p_preapproval, mp_payer_email = coalesce(p_payer_email, mp_payer_email)
    where id = p_company;
    return atual;  -- assinatura anterior (o servidor cancela se for diferente)
  elsif p_preapproval = atual then
    update welkit_companies set subscription_status = novo_status where id = p_company;
  end if;
  return null;
end $$;
revoke all on function public.welkit_mp_sync(text, uuid, text, text, text, text, text) from public, authenticated;
grant execute on function public.welkit_mp_sync(text, uuid, text, text, text, text, text) to anon;

-- RLS
alter table public.welkit_companies enable row level security;
alter table public.welkit_company_members enable row level security;
alter table public.welkit_guides enable row level security;
alter table public.welkit_guide_sections enable row level security;
alter table public.welkit_section_items enable row level security;

create policy "welkit membro lê empresa" on public.welkit_companies for select using (public.welkit_is_member(id));
create policy "welkit membro edita empresa" on public.welkit_companies for update using (public.welkit_is_member(id));
create policy "welkit membro lê membros" on public.welkit_company_members for select using (public.welkit_is_member(company_id));

create policy "welkit lê guias" on public.welkit_guides for select using (public.welkit_is_member(company_id));
create policy "welkit cria guias" on public.welkit_guides for insert
  with check (public.welkit_is_member(company_id) and public.welkit_company_is_active(company_id));
create policy "welkit edita guias" on public.welkit_guides for update
  using (public.welkit_is_member(company_id) and public.welkit_company_is_active(company_id));
create policy "welkit apaga guias" on public.welkit_guides for delete using (public.welkit_is_member(company_id));

create policy "welkit lê seções" on public.welkit_guide_sections for select using (public.welkit_is_member(public.welkit_guide_company(guide_id)));
create policy "welkit escreve seções" on public.welkit_guide_sections for all
  using (public.welkit_is_member(public.welkit_guide_company(guide_id)) and public.welkit_company_is_active(public.welkit_guide_company(guide_id)))
  with check (public.welkit_is_member(public.welkit_guide_company(guide_id)) and public.welkit_company_is_active(public.welkit_guide_company(guide_id)));

create policy "welkit lê itens" on public.welkit_section_items for select using (public.welkit_is_member(public.welkit_section_company(section_id)));
create policy "welkit escreve itens" on public.welkit_section_items for all
  using (public.welkit_is_member(public.welkit_section_company(section_id)) and public.welkit_company_is_active(public.welkit_section_company(section_id)))
  with check (public.welkit_is_member(public.welkit_section_company(section_id)) and public.welkit_company_is_active(public.welkit_section_company(section_id)));

-- Storage: bucket público, pasta = id da empresa.
-- welkit_folder_company nunca dá erro (devolve null), para não afetar uploads de outros buckets do mesmo projeto.
create or replace function public.welkit_folder_company(p_bucket text, p_name text)
returns uuid language sql immutable set search_path = public as $$
  select case when p_bucket = 'welkit-media' and split_part(p_name, '/', 1) ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
              then split_part(p_name, '/', 1)::uuid end;
$$;
insert into storage.buckets (id, name, public) values ('welkit-media', 'welkit-media', true)
  on conflict (id) do nothing;
create policy "welkit-media leitura" on storage.objects for select using (bucket_id = 'welkit-media');
create policy "welkit-media upload" on storage.objects for insert to authenticated
  with check (bucket_id = 'welkit-media' and public.welkit_is_member(public.welkit_folder_company(bucket_id, name))
              and public.welkit_company_is_active(public.welkit_folder_company(bucket_id, name)));
create policy "welkit-media update" on storage.objects for update to authenticated
  using (bucket_id = 'welkit-media' and public.welkit_is_member(public.welkit_folder_company(bucket_id, name)));
create policy "welkit-media delete" on storage.objects for delete to authenticated
  using (bucket_id = 'welkit-media' and public.welkit_is_member(public.welkit_folder_company(bucket_id, name)));
