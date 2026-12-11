-- Up Migration
-- The quotation PDF is drawn in the traveller's site currency. The inputs are stored with the
-- document (30-day lifetime, same as the file) so it can be downloaded again in another
-- currency without calling the AI again. Documents made by the team have no source.
ALTER TABLE tour_documents ADD COLUMN source jsonb;

DROP FUNCTION create_tour_document(uuid, text, text, timestamptz);
CREATE FUNCTION create_tour_document(
  p_ai_session_id uuid,
  p_token_hash text,
  p_file_path text,
  p_expires_at timestamptz,
  p_source jsonb DEFAULT NULL
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $$
DECLARE
  v_id uuid;
BEGIN
  IF p_token_hash IS NULL OR length(p_token_hash) <> 64 THEN
    RAISE EXCEPTION 'invalid_token_hash' USING ERRCODE = 'P0001';
  END IF;
  IF p_file_path IS NULL OR length(p_file_path) < 1 THEN
    RAISE EXCEPTION 'invalid_file_path' USING ERRCODE = 'P0001';
  END IF;
  IF p_source IS NOT NULL AND jsonb_typeof(p_source) <> 'object' THEN
    RAISE EXCEPTION 'invalid_source' USING ERRCODE = 'P0001';
  END IF;

  INSERT INTO tour_documents (ai_session_id, token_hash, file_path, expires_at, source)
  VALUES (p_ai_session_id, p_token_hash, p_file_path, p_expires_at, p_source)
  RETURNING id INTO v_id;

  RETURN v_id;
END;
$$;

DROP FUNCTION get_tour_document(text);
CREATE FUNCTION get_tour_document(p_token_hash text)
RETURNS TABLE (file_path text, expires_at timestamptz, source jsonb)
LANGUAGE sql
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $$
  SELECT d.file_path, d.expires_at, d.source
  FROM tour_documents d
  WHERE d.token_hash = p_token_hash
    AND d.expires_at > now()
  LIMIT 1;
$$;

REVOKE ALL ON FUNCTION create_tour_document(uuid, text, text, timestamptz, jsonb) FROM PUBLIC;
REVOKE ALL ON FUNCTION get_tour_document(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION create_tour_document(uuid, text, text, timestamptz, jsonb)
  TO golanka_public;
GRANT EXECUTE ON FUNCTION get_tour_document(text) TO golanka_public;

-- Down Migration
DROP FUNCTION create_tour_document(uuid, text, text, timestamptz, jsonb);
CREATE FUNCTION create_tour_document(
  p_ai_session_id uuid,
  p_token_hash text,
  p_file_path text,
  p_expires_at timestamptz
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $$
DECLARE
  v_id uuid;
BEGIN
  IF p_token_hash IS NULL OR length(p_token_hash) <> 64 THEN
    RAISE EXCEPTION 'invalid_token_hash' USING ERRCODE = 'P0001';
  END IF;
  IF p_file_path IS NULL OR length(p_file_path) < 1 THEN
    RAISE EXCEPTION 'invalid_file_path' USING ERRCODE = 'P0001';
  END IF;
  INSERT INTO tour_documents (ai_session_id, token_hash, file_path, expires_at)
  VALUES (p_ai_session_id, p_token_hash, p_file_path, p_expires_at)
  RETURNING id INTO v_id;
  RETURN v_id;
END;
$$;
REVOKE ALL ON FUNCTION create_tour_document(uuid, text, text, timestamptz) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION create_tour_document(uuid, text, text, timestamptz) TO golanka_public;

DROP FUNCTION get_tour_document(text);
CREATE FUNCTION get_tour_document(p_token_hash text)
RETURNS TABLE (file_path text, expires_at timestamptz)
LANGUAGE sql
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $$
  SELECT d.file_path, d.expires_at
  FROM tour_documents d
  WHERE d.token_hash = p_token_hash
    AND d.expires_at > now()
  LIMIT 1;
$$;
REVOKE ALL ON FUNCTION get_tour_document(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION get_tour_document(text) TO golanka_public;

ALTER TABLE tour_documents DROP COLUMN source;
