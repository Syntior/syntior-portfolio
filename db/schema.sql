-- Syntior database schema (Neon Postgres).
--
-- Safe to run more than once: everything is "if not exists".
-- Apply with:  npm run db:setup

-- Community applications from the join form on /community.
create table if not exists applications (
  id            uuid primary key default gen_random_uuid(),
  created_at    timestamptz not null default now(),

  -- What the applicant submitted.
  name          text not null,
  email         text not null,
  phone         text not null,
  github        text not null,          -- GitHub's own spelling, verified on submit
  area          text not null,
  skills        text[] not null default '{}',
  ai_tools      text[] not null default '{}',
  motivation    text not null,

  -- The team's review, edited on the /admin page.
  status        text not null default 'new'
                check (status in ('new', 'interview_scheduled', 'accepted', 'rejected')),
  interview_at  timestamptz,
  notes         text not null default '',
  updated_at    timestamptz not null default now()
);

-- When the interview invitation was last emailed from /admin, and by whom.
alter table applications add column if not exists interview_email_sent_at timestamptz;
alter table applications add column if not exists interview_email_sent_by text;

create index if not exists applications_created_at_idx on applications (created_at desc);
create index if not exists applications_status_idx on applications (status);

-- Messages from clients: the contact page, the "Get expert help" forms on
-- technology and service pages, the chat bot and the consultation form.
-- Attachments are NOT stored here (they would fill the database); only their
-- file names, while the files arrive by email.
create table if not exists messages (
  id              uuid primary key default gen_random_uuid(),
  created_at      timestamptz not null default now(),
  source          text not null
                  check (source in ('contact', 'technology', 'service', 'chat', 'consultation')),

  name            text not null,
  email           text not null,
  phone           text not null default '',
  company         text not null default '',
  subject         text not null default '',
  message         text not null,
  contact_method  text not null default '',   -- consultation: any / email / phone
  nda             boolean not null default false,
  attachments     text[] not null default '{}',

  -- The team's handling, edited on /admin/messages.
  status          text not null default 'new'
                  check (status in ('new', 'read', 'replied', 'archived')),
  notes           text not null default '',
  updated_at      timestamptz not null default now()
);

-- Databases made before the technology and service sources existed: widen
-- the allowed sources. Safe to run again.
alter table messages drop constraint if exists messages_source_check;
alter table messages add constraint messages_source_check
  check (source in ('contact', 'technology', 'service', 'chat', 'consultation'));

create index if not exists messages_created_at_idx on messages (created_at desc);
create index if not exists messages_status_idx on messages (status);

-- Files attached to client messages. The files themselves live in
-- Cloudinary as private ("authenticated") assets; only this reference is
-- stored here. Admins download them through short-lived signed links.
create table if not exists message_files (
  id             uuid primary key default gen_random_uuid(),
  message_id     uuid not null references messages (id) on delete cascade,
  original_name  text not null,
  bytes          integer not null,
  provider       text not null default 'cloudinary',
  public_id      text not null,
  resource_type  text not null,          -- image / raw / video (Cloudinary)
  format         text not null default '',
  created_at     timestamptz not null default now()
);

create index if not exists message_files_message_id_idx on message_files (message_id);

-- Compression: Postgres already compresses any text value over ~2 KB when
-- saving it (TOAST). LZ4 is faster than the default and compresses as well,
-- so use it for the long free-text columns. Search keeps working, because
-- the database decompresses transparently. (Needs Postgres 14+.)
alter table applications alter column motivation set compression lz4;
alter table applications alter column notes      set compression lz4;
alter table messages     alter column message    set compression lz4;
alter table messages     alter column notes      set compression lz4;

-- Team members who can log in to /admin. Added and removed with
-- `npm run admin:add` / `npm run admin:remove`. Passwords are stored only as
-- scrypt hashes (see src/lib/password.ts), never in plain text.
create table if not exists admins (
  id             uuid primary key default gen_random_uuid(),
  email          text not null unique,     -- always stored lower-case
  name           text not null,
  password_hash  text not null,
  created_at     timestamptz not null default now(),
  last_login_at  timestamptz
);

-- Logged-in admin sessions. The browser holds a random token in an
-- httpOnly cookie; only its SHA-256 hash is stored here.
create table if not exists admin_sessions (
  token_hash  text primary key,
  admin_id    uuid not null references admins (id) on delete cascade,
  created_at  timestamptz not null default now(),
  expires_at  timestamptz not null
);

create index if not exists admin_sessions_expires_at_idx on admin_sessions (expires_at);
