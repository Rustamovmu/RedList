-- D-074: search quality.
-- Plural forms of common names ("elephants" finds "African bush elephant"): an English-stemmed index beside the 'simple' one of 0002.
CREATE INDEX IF NOT EXISTS species_names_fts_english ON species_names USING gin (to_tsvector('english', name));--> statement-breakpoint
-- "Did you mean": trigram word similarity between a search that matched nothing and the names of published species.
-- pg_trgm is a trusted extension (PostgreSQL 13+), shipped with PostgreSQL itself.
CREATE EXTENSION IF NOT EXISTS pg_trgm;
