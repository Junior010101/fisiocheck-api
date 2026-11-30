const fs = require("fs");
const path = require("path");
const mysql = require("mysql2/promise");
const db = require("./database");

const MIGRATIONS_DIR = path.join(__dirname, "..", "..", "migrations");

function buildSslConfig() {
  if (process.env.DB_SSL === "false") {
    return undefined;
  }

  const sslConfig = {
    minVersion: "TLSv1.2",
    rejectUnauthorized: process.env.DB_SSL_REJECT_UNAUTHORIZED !== "false",
  };

  if (process.env.DB_SSL_CA && fs.existsSync(process.env.DB_SSL_CA)) {
    sslConfig.ca = fs.readFileSync(process.env.DB_SSL_CA, "utf8");
  } else if (fs.existsSync("/etc/ssl/certs/ca-certificates.crt")) {
    sslConfig.ca = fs.readFileSync(
      "/etc/ssl/certs/ca-certificates.crt",
      "utf8",
    );
  }

  return sslConfig;
}

async function ensureDatabaseExists() {
  const { DB_HOST, DB_PORT, PORT, DB_USER, DB_PASSWORD, DB_NAME } = process.env;
  if (!DB_NAME) {
    return;
  }

  let adminConn;

  try {
    adminConn = await mysql.createConnection({
      host: DB_HOST,
      port: Number(DB_PORT || PORT || 4000),
      user: DB_USER,
      password: DB_PASSWORD,
      ssl: buildSslConfig(),
    });

    await adminConn.query(
      `CREATE DATABASE IF NOT EXISTS \`${DB_NAME}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`,
    );
  } catch (error) {
    console.warn(
      `Aviso ao verificar/criar o banco "${DB_NAME}": ${error.message}`,
    );
  } finally {
    if (adminConn) {
      await adminConn.end();
    }
  }
}

async function initDatabase() {
  const dbName = process.env.DB_NAME;

  try {
    await ensureDatabaseExists();

    await db.query(`
      CREATE TABLE IF NOT EXISTS schema_migrations (
        filename VARCHAR(255) PRIMARY KEY,
        applied_at DATETIME DEFAULT CURRENT_TIMESTAMP NOT NULL
      )
    `);

    const [appliedRows] = await db.query(
      "SELECT filename FROM schema_migrations",
    );
    const appliedFiles = new Set(appliedRows.map((row) => row.filename));

    if (!fs.existsSync(MIGRATIONS_DIR)) {
      console.log("Pasta de migrations não encontrada, nada a aplicar.");
      return;
    }

    const files = fs
      .readdirSync(MIGRATIONS_DIR)
      .filter((file) => file.endsWith(".sql"))
      .sort((a, b) => a.localeCompare(b));

    for (const file of files) {
      if (appliedFiles.has(file)) {
        continue;
      }

      const filePath = path.join(MIGRATIONS_DIR, file);
      const sql = fs.readFileSync(filePath, "utf8").trim();

      if (!sql) {
        continue;
      }

      console.log(`Aplicando ${file}...`);
      await db.query(sql);
      await db.query("INSERT INTO schema_migrations (filename) VALUES (?)", [
        file,
      ]);
    }

    console.log(
      `Banco "${dbName}" inicializado e migrações aplicadas com sucesso!`,
    );
  } catch (error) {
    console.error("Erro ao inicializar o banco:", error.message);
    process.exitCode = 1;
  } finally {
    await db.end();
  }
}

initDatabase();
