create extension if not exists vector with schema extensions;

create table if not exists public.course_documents (
  id bigint generated always as identity primary key,
  content text not null,
  metadata jsonb not null default '{}'::jsonb,
  embedding extensions.vector(1536) not null,
  created_at timestamptz not null default now()
);

create index if not exists course_documents_embedding_idx
  on public.course_documents using hnsw (embedding vector_cosine_ops);

alter table public.course_documents enable row level security;
revoke all on public.course_documents from anon, authenticated;
grant select, insert, update, delete on public.course_documents to service_role;
grant usage, select on sequence public.course_documents_id_seq to service_role;

create or replace function public.match_course_documents(
  query_embedding extensions.vector(1536),
  match_count int,
  filter jsonb default '{}'::jsonb
)
returns table (
  id bigint,
  content text,
  metadata jsonb,
  similarity float
)
language sql
stable
security invoker
set search_path = ''
as $$
  select
    course_documents.id,
    course_documents.content,
    course_documents.metadata,
    1 - (course_documents.embedding OPERATOR(extensions.<=>) query_embedding) as similarity
  from public.course_documents
  where course_documents.metadata @> filter
  order by course_documents.embedding OPERATOR(extensions.<=>) query_embedding
  limit least(greatest(match_count, 1), 8);
$$;

revoke all on function public.match_course_documents(extensions.vector, int, jsonb) from public, anon, authenticated;
grant execute on function public.match_course_documents(extensions.vector, int, jsonb) to service_role;
