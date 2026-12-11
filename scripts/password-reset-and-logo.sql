-- Códigos para recuperar la contraseña
CREATE TABLE IF NOT EXISTS password_resets (
  email      TEXT PRIMARY KEY,
  code_hash  TEXT NOT NULL,
  attempts   INTEGER NOT NULL DEFAULT 0,
  expires_at TIMESTAMPTZ NOT NULL,
  sent_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Logo del negocio (la foto de perfil ya usa avatar_url)
ALTER TABLE professionals ADD COLUMN IF NOT EXISTS logo_url TEXT;

-- Imagen de fondo detrás de la foto de perfil
ALTER TABLE professionals ADD COLUMN IF NOT EXISTS banner_url TEXT;
