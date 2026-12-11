-- Muro público (pizarrón): mensajes y dibujos de cualquier visitante.
-- Ejecutar una vez en Supabase → SQL Editor.
CREATE TABLE IF NOT EXISTS wall_posts (
  id         UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  author_id  UUID        REFERENCES profiles (id) ON DELETE SET NULL,
  nickname   VARCHAR(24) NOT NULL,
  message    VARCHAR(200) NOT NULL DEFAULT '',
  drawing    JSONB,
  created_at TIMESTAMP   NOT NULL DEFAULT now(),
  CONSTRAINT wall_posts_not_empty CHECK (message <> '' OR drawing IS NOT NULL)
);

CREATE INDEX IF NOT EXISTS idx_wall_posts_created_at ON wall_posts (created_at DESC);

-- El backend se conecta como rol postgres (ignora RLS). Con RLS activado y sin políticas,
-- la API pública de Supabase no puede leer ni escribir esta tabla.
ALTER TABLE wall_posts ENABLE ROW LEVEL SECURITY;
