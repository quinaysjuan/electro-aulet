CREATE TABLE IF NOT EXISTS productos (
  id BIGSERIAL PRIMARY KEY,
  nombre TEXT NOT NULL,
  categoria TEXT NOT NULL,
  descripcion TEXT NOT NULL DEFAULT '',
  precio NUMERIC(12,0),
  disponible BOOLEAN NOT NULL DEFAULT TRUE,
  orden INT NOT NULL DEFAULT 0,
  imagen_url TEXT NOT NULL DEFAULT ''
);

CREATE TABLE IF NOT EXISTS ajustes (
  id INT PRIMARY KEY CHECK (id = 1),
  whatsapp TEXT NOT NULL DEFAULT '573105445419',
  direccion TEXT NOT NULL DEFAULT 'Cl. 23 #35-86, Cristóbal Colón, Cali, Valle del Cauca',
  horario TEXT NOT NULL DEFAULT 'Lun–Sáb · Cierra a las 6:00 p.m.',
  instagram TEXT NOT NULL DEFAULT 'https://www.instagram.com/electrooutletcali/?hl=es-la',
  maps_url TEXT NOT NULL DEFAULT 'https://maps.google.com/?q=Cl.+23+%2335-86,+Cristobal+Colon,+Cali'
);

INSERT INTO ajustes (id) VALUES (1) ON CONFLICT (id) DO NOTHING;
