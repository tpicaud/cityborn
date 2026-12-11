CREATE FUNCTION pg_temp.url_decode(value text) RETURNS text LANGUAGE plpgsql IMMUTABLE AS $$
BEGIN
  RETURN (
    SELECT convert_from(
      string_agg(
        CASE WHEN m[1] IS NOT NULL THEN decode(m[1], 'hex') ELSE convert_to(m[2], 'UTF8') END,
        ''::bytea ORDER BY ord
      ),
      'UTF8'
    )
    FROM regexp_matches(value, '%([0-9a-fA-F]{2})|([^%])', 'g') WITH ORDINALITY AS t(m, ord)
  );
EXCEPTION WHEN OTHERS THEN
  RETURN NULL;
END;
$$;

CREATE FUNCTION pg_temp.url_encode(value text) RETURNS text LANGUAGE sql IMMUTABLE AS $$
  SELECT string_agg(
    CASE
      WHEN byte < 128 AND chr(byte) ~ '[A-Za-z0-9_.~()!,*''-]' THEN chr(byte)
      ELSE '%' || upper(lpad(to_hex(byte), 2, '0'))
    END,
    '' ORDER BY i
  )
  FROM generate_series(0, length(convert_to(value, 'UTF8')) - 1) AS i
  CROSS JOIN LATERAL get_byte(convert_to(value, 'UTF8'), i) AS byte
$$;

CREATE FUNCTION pg_temp.commons_original_url(file_name text) RETURNS text LANGUAGE sql IMMUTABLE AS $$
  SELECT 'https://upload.wikimedia.org/wikipedia/commons/'
    || substr(md5(convert_to(name, 'UTF8')), 1, 1) || '/'
    || substr(md5(convert_to(name, 'UTF8')), 1, 2) || '/'
    || pg_temp.url_encode(name)
  FROM (
    SELECT upper(left(spaced, 1)) || substr(spaced, 2) AS name
    FROM (SELECT replace(file_name, ' ', '_') AS spaced) AS normalized
  ) AS capitalized
$$;

UPDATE "GuessObject"
SET "image" = pg_temp.commons_original_url(
    pg_temp.url_decode(substring("image" from '(?i)Special:FilePath/([^?#]+)'))
  )
WHERE "image" ~* '^https?://commons\.wikimedia\.org/wiki/Special:FilePath/[^?#]+'
  AND pg_temp.url_decode(substring("image" from '(?i)Special:FilePath/([^?#]+)')) IS NOT NULL;

UPDATE "GuessObject"
SET "image" = regexp_replace(
    "image",
    '^https://(upload|thumb)\.wikimedia\.org/wikipedia/commons/thumb/([0-9a-f]/[0-9a-f]{2})/([^/?#]+)/[0-9]+px-([^/?#]+)(\?.*)?$',
    'https://upload.wikimedia.org/wikipedia/commons/thumb/\2/\3/500px-\4',
    'i'
  )
WHERE "image" ~* '^https://(upload|thumb)\.wikimedia\.org/wikipedia/commons/thumb/[0-9a-f]/[0-9a-f]{2}/[^/?#]+/[0-9]+px-[^/?#]+(\?.*)?$';

UPDATE "GuessObject"
SET "image" = regexp_replace(
    "image",
    '^https://upload\.wikimedia\.org/wikipedia/commons/([0-9a-f]/[0-9a-f]{2})/([^/?#]+)(\?.*)?$',
    'https://upload.wikimedia.org/wikipedia/commons/thumb/\1/\2/500px-\2',
    'i'
  ) || CASE
    WHEN "image" ~* '\.svg(\?.*)?$' THEN '.png'
    WHEN "image" ~* '\.tiff?(\?.*)?$' THEN '.jpg'
    ELSE ''
  END
WHERE "image" ~* '^https://upload\.wikimedia\.org/wikipedia/commons/[0-9a-f]/[0-9a-f]{2}/[^/?#]+\.(jpe?g|png|gif|webp|svg|tiff?)(\?.*)?$';
