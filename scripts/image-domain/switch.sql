\set ON_ERROR_STOP on
BEGIN;
SET LOCAL session_replication_role = replica;
SELECT set_config('image_domain.from', :'from', true), set_config('image_domain.to', :'to', true) \g /dev/null

DO $$
DECLARE
  old_url text := current_setting('image_domain.from');
  new_url text := current_setting('image_domain.to');
  col record;
  changed bigint;
BEGIN
  FOR col IN
    SELECT c.relname AS tbl, a.attname AS name, format_type(a.atttypid, NULL) AS type
    FROM pg_attribute a
    JOIN pg_class c ON c.oid = a.attrelid
    WHERE c.relnamespace = 'public'::regnamespace
      AND c.relkind = 'r'
      AND a.attnum > 0
      AND NOT a.attisdropped
      AND a.attgenerated = ''
      AND format_type(a.atttypid, NULL) IN ('text', 'character varying', 'json', 'jsonb', 'text[]', 'character varying[]')
    ORDER BY 1, 2
  LOOP
    EXECUTE format('UPDATE public.%I SET %I = replace(%I::text, $1, $2)::%s WHERE strpos(%I::text, $1) > 0',
      col.tbl, col.name, col.name, col.type, col.name)
      USING old_url, new_url;
    GET DIAGNOSTICS changed = ROW_COUNT;
    IF changed > 0 THEN
      RAISE NOTICE '%.%: % rows', col.tbl, col.name, changed;
    END IF;
  END LOOP;
END $$;

\if :{?apply}
\else
  \set apply 0
\endif
SELECT :'apply' = '1' AS commit_now \gset
\if :commit_now
  COMMIT;
  \echo APPLIED
\else
  ROLLBACK;
  \echo DRY RUN, nothing changed
\endif
