-- ============================================================================
-- Art Spirit — Schéma Supabase : réservations & disponibilités
-- À exécuter dans l'éditeur SQL de ton projet Supabase (Dashboard > SQL Editor).
-- ============================================================================

-- 1. Config des horaires d'ouverture, par jour de la semaine.
--    day_of_week : 0 = dimanche, 1 = lundi, ... 6 = samedi (convention JS Date.getDay()).
--    is_open = false => le studio ne prend aucun rdv ce jour-là.
create table if not exists availability_config (
  id uuid primary key default gen_random_uuid(),
  day_of_week smallint not null unique check (day_of_week between 0 and 6),
  is_open boolean not null default true,
  start_time time not null,       -- ex: '10:00'
  end_time time not null,         -- ex: '16:30'
  slot_duration_minutes int not null default 60,
  updated_at timestamptz not null default now()
);

-- Valeurs de départ, d'après les horaires réels du studio.
-- Dimanche fermé par défaut — à ajuster dans l'admin plus tard si besoin.
insert into availability_config (day_of_week, is_open, start_time, end_time, slot_duration_minutes) values
  (0, false, '10:00', '16:30', 60), -- dimanche : fermé
  (1, true,  '10:00', '16:30', 60), -- lundi
  (2, true,  '10:00', '16:30', 60), -- mardi
  (3, true,  '10:00', '18:00', 60), -- mercredi : horaires étendus
  (4, true,  '10:00', '16:30', 60), -- jeudi
  (5, true,  '10:00', '16:30', 60), -- vendredi
  (6, true,  '10:00', '16:30', 60)  -- samedi
on conflict (day_of_week) do nothing;

-- 2. Jours de fermeture exceptionnelle (vacances, jours fériés, indispo ponctuelle).
create table if not exists closed_dates (
  id uuid primary key default gen_random_uuid(),
  date date not null unique,
  reason text,
  created_at timestamptz not null default now()
);

-- 3. Réservations.
--    Pas de compte client : identification par nom/téléphone/email à chaque réservation.
--    Le token sert au lien sécurisé unique (annulation/modification sans login).
create table if not exists bookings (
  id uuid primary key default gen_random_uuid(),
  manage_token uuid not null default gen_random_uuid(),  -- utilisé dans le lien /rdv/:token

  -- Créneau réservé
  booking_date date not null,
  start_time time not null,
  end_time time not null,

  -- Prestation choisie (référence libre vers src/data/pricing.js pour l'instant ;
  -- deviendra une vraie clé étrangère quand les prestations passeront en base, cf. admin).
  service_label text not null,
  service_price int,             -- en FCFA, informatif

  -- Client (guest, pas de compte)
  full_name text not null,
  phone text not null,
  email text not null,
  notes text,

  -- Statut du cycle de vie
  status text not null default 'pending'
    check (status in ('pending', 'awaiting_payment', 'confirmed', 'cancelled', 'completed', 'no_show')),

  -- Paiement Wave
  payment_status text not null default 'unpaid'
    check (payment_status in ('unpaid', 'paid', 'refunded')),
  payment_reference text,        -- référence transaction Wave si dispo

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Un seul rdv ACTIF par créneau (on empêche le double-booking), mais un rdv annulé
-- ne doit pas bloquer le créneau pour toujours — d'où l'index partiel plutôt qu'une
-- contrainte UNIQUE classique sur (booking_date, start_time).
create unique index if not exists unique_active_slot
  on bookings (booking_date, start_time)
  where (status <> 'cancelled');

-- Index pour accélérer les requêtes de dispo (les plus fréquentes).
create index if not exists idx_bookings_date on bookings (booking_date);
create index if not exists idx_bookings_status on bookings (status);

-- Trigger simple pour maintenir updated_at à jour.
create or replace function set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists trg_bookings_updated_at on bookings;
create trigger trg_bookings_updated_at
  before update on bookings
  for each row execute function set_updated_at();

-- ============================================================================
-- Row Level Security
-- ============================================================================
-- Le site public (clé anon) ne doit JAMAIS pouvoir lire les infos des autres
-- clients (nom, téléphone, email) — seulement savoir quels créneaux sont pris.
-- Toute lecture/écriture sensible passe par les routes API serverless
-- (service_role key, jamais exposée au navigateur).

alter table bookings enable row level security;
alter table availability_config enable row level security;
alter table closed_dates enable row level security;

-- Aucune policy publique définie ici volontairement : par défaut, RLS bloque tout
-- accès direct depuis le frontend avec la clé anon. Les API routes (api/*.js)
-- utilisent la clé service_role côté serveur, qui contourne RLS — c'est donc
-- elles qui décident précisément ce qui est exposé au client (ex: uniquement
-- l'heure des créneaux pris, jamais le nom du client qui a réservé).
