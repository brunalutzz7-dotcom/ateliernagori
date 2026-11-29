-- ============================================================
-- Atelier Nagori · Frete das entregas
-- Rode este SQL UMA VEZ no Supabase:
--   Dashboard do Supabase  ->  SQL Editor  ->  New query  ->  cole tudo  ->  Run
-- Isso cria dois campos na tabela de vendas pra guardar o frete:
--   frete          = quanto você COBROU do cliente pela entrega
--   frete_repasse  = quanto você REPASSOU ao motorista
-- A diferença (a "sobra de frete") é o único pedaço que entra como lucro.
-- O frete NÃO entra no faturamento das peças, pra não distorcer a margem.
-- ============================================================

alter table public.vendas add column if not exists frete         numeric default 0;
alter table public.vendas add column if not exists frete_repasse numeric default 0;
