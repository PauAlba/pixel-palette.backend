import { pgPool } from '../config/db.js';

async function clean() {
  try {
    const res = await pgPool.query("DELETE FROM users WHERE email LIKE '%@test.com'");
    console.log(`¡Éxito! Se han borrado ${res.rowCount} usuarios de prueba basura de tu base de datos.`);
  } catch (err) {
    console.error('Error limpiando:', err);
  } finally {
    process.exit(0);
  }
}

clean();
