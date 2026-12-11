# Welkit — guias de boas-vindas para hospedagens

SaaS multiempresa para casas de temporada (Airbnb), pousadas e redes de hotéis criarem o **manual do hóspede**
em **5 idiomas (PT, EN, ES, FR, IT)**, com a própria marca, e entregarem em **PDF** ou por **link online + QR Code**.

## O que já funciona

| Área | Recursos |
|---|---|
| Cadastro | Conta + empresa criadas juntas; **teste grátis de 24h** (até 3 guias); depois o editor e o link ficam pausados até assinar |
| Planos | Por quantidade de guias (Solo 1 · Anfitrião 5 · Pro 15 · Rede 50) × modalidade **PDF** ou **Online + PDF**; nesta fase **sem pagamento online**: a empresa pede o plano pelo WhatsApp e o administrador ativa em `/app/admin` |
| Marca | Logotipo, paleta de cores (com paletas prontas) e contato padrão da empresa |
| Guia (unidade) | Foto de capa opcional, logo opcional na capa, cores próprias opcionais, **contato próprio por unidade**, endereço → mapa + rota Google Maps/Waze + roteiro escrito |
| Seções | 19 tipos (Wi-Fi com copiar senha, check-in/out com horário, regras, equipamentos **com foto**, onde comer, o que fazer, telefones úteis, pets, piscina…), reordenar, ocultar, seção livre |
| Idiomas | Tradução automática pelo **Google Tradutor gratuito** (sem chave, como o site Visit-amontada; a API oficial é opcional via `GOOGLE_TRANSLATE_API_KEY`) a partir do idioma padrão; edições manuais ficam marcadas e não são sobrescritas |
| Entrega | PDF por idioma (capa, QR da rota, QR da versão online) · link público `/g/slug` que abre no idioma do celular · QR Code PNG |
| WhatsApp | Botão flutuante com mensagem pronta, horário de atendimento e aviso “online agora / fora do horário” (padrão da empresa ou por unidade) |
| Marés e vento | Seção opcional por região: tábua de marés (`apptour.mares`, estação de referência + correção em minutos) e mapa de vento do Windy + link de previsão. Regiões em `src/lib/regions.ts` (Icaraí de Amontada já configurada) |
| Escala | Duplicar guia (para redes com várias casas parecidas) |
| Segurança | RLS no Postgres: cada empresa só vê os próprios dados; limite de guias e fim do teste validados **no banco**; campos de cobrança protegidos |

## Stack
Next.js 16 (App Router) · Supabase (Auth, Postgres, Storage) · Google Tradutor · @react-pdf/renderer · Tailwind 4

## Infraestrutura (fase 1: compartilhada)

Roda no **mesmo projeto Supabase do Visit-amontada / Hotelapp** (`yxmjeqsokdyvssumuvlr`). Para não interferir:
- tudo no banco tem prefixo `welkit_` (tabelas, funções) e o bucket é `welkit-media`;
- **não há gatilho em `auth.users`**: a empresa é criada no primeiro acesso ao painel (`welkit_my_company`);
- o app não usa a chave service_role: o guia público e o webhook passam por funções `security definer`
  (`welkit_public_guide`, `welkit_admin_*`).

Para migrar para infraestrutura própria: rode `supabase/migrations/0001_init.sql` no novo projeto, copie as tabelas `welkit_*`
e os arquivos do bucket, troque as variáveis na Vercel.

### Login único com o Hotelapp
Como o Supabase é o mesmo, um botão no Hotelapp pode abrir o Welkit já logado:
```js
const { data: { session } } = await supabase.auth.getSession();
window.open(`https://SEU-WELKIT/auth/sso#access_token=${session.access_token}&refresh_token=${session.refresh_token}`);
```

### Variáveis (Vercel)
Veja `.env.example`. Administradores = e-mails da tabela `app_admins` (a mesma do Visit-amontada).
O banco já tem a função `welkit_mp_sync` e as colunas `mp_*` para ligar o Mercado Pago no futuro.
Supabase → Authentication → URL Configuration: adicione `https://SEU-WELKIT/auth/callback` em *Redirect URLs*.

Preços e limites ficam na tabela `welkit_plans` (a página inicial usa `src/lib/plans.ts`).

## Estrutura
```
supabase/migrations/0001_init.sql   esquema, RLS, triggers, bucket de imagens
src/app/page.tsx                    landing + preços
src/app/(auth)/                     entrar / cadastro
src/app/app/                        painel: guias, editor, marca, plano, server actions
src/app/g/[slug]/[lang]/            guia público do hóspede
src/app/preview/[id]/[lang]/        pré-visualização (logado)
src/app/api/guides/[id]/pdf|qr      exportação PDF e QR Code
src/app/app/admin                   painel do administrador (ativar planos, estender teste)
src/app/auth/sso                    entrada já logada vinda do Hotelapp
src/components/guide/GuideView.tsx  layout do guia (mobile first)
src/lib/pdf/GuidePdf.tsx            layout do PDF
src/lib/sections.ts                 catálogo de seções e títulos nos 5 idiomas
```

## Próximos passos sugeridos
- Convidar membros da equipe (a tabela `company_members` já suporta papéis)
- Grupos/“propriedades” para redes com muitos hotéis (pasta de guias)
- Fonte com suporte a mais caracteres no PDF (hoje Helvetica, cobre PT/EN/ES/FR/IT)
- Estatísticas de acesso ao link online
- Domínio próprio por empresa
