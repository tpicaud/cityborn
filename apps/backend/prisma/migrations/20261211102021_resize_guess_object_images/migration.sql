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
