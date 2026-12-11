-- Preço único: R$ 39/ano por propriedade, sem faixas
delete from public.welkit_price_tiers where from_qty <> 1;
update public.welkit_price_tiers set price_cents_year = 3900 where from_qty = 1;

-- Adicionais avulsos (ex.: configuração assistida do primeiro guia)
create table if not exists public.welkit_addons (
  key text primary key,
  name text not null,
  description text,
  price_cents int not null check (price_cents >= 0),
  sort int not null default 0
);
insert into public.welkit_addons (key, name, description, price_cents, sort)
values ('setup', 'Suporte para criar o primeiro guia', 'Ajudamos a montar e revisar seu primeiro guia', 6000, 1)
on conflict (key) do nothing;
alter table public.welkit_addons enable row level security;
drop policy if exists "welkit_addons leitura" on public.welkit_addons;
create policy "welkit_addons leitura" on public.welkit_addons for select using (true);

-- Preço dos extras da estadia (texto livre: "R$ 80", "R$ 50 por pessoa")
alter table public.welkit_section_items add column if not exists price text;
