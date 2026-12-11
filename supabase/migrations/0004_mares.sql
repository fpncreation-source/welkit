-- Tábua de marés para os guias: lê a previsão já existente em apptour.mares (estação de referência)
-- e aplica a correção em minutos do local. Datas e horas em America/Fortaleza.
create or replace function public.welkit_tides(p_station text, p_correction int, p_from date, p_days int)
returns table (dia date, hora text, tipo text, altura numeric)
language sql stable security definer set search_path = public, apptour as $$
  select (t at time zone 'America/Fortaleza')::date,
         to_char(t at time zone 'America/Fortaleza', 'HH24:MI'),
         m.tipo, m.altura
  from apptour.mares m,
       lateral (select m.momento + make_interval(mins => greatest(-240, least(240, coalesce(p_correction, 0))))) x(t)
  where m.estacao = p_station
    and (t at time zone 'America/Fortaleza')::date between p_from and p_from + greatest(1, least(coalesce(p_days, 3), 14)) - 1
  order by t;
$$;
grant execute on function public.welkit_tides(text, int, date, int) to anon, authenticated;
