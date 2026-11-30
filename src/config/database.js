const fs = require("fs");
const path = require("path");
const mysql = require("mysql2/promise");

// .env fica na raiz do projeto (src/config -> ../../.env)
require("dotenv").config({ path: path.join(__dirname, "..", "..", ".env") });

function buildSslConfig() {
  // Permite desativar SSL via DB_SSL=false se rodar contra um MySQL local sem TLS
  if (process.env.DB_SSL === "false") {
    return undefined;
  }

  const sslConfig = {
    minVersion: "TLSv1.2",
    rejectUnauthorized: process.env.DB_SSL_REJECT_UNAUTHORIZED !== "false",
  };

  if (process.env.DB_SSL_CA) {
    sslConfig.ca = fs.readFileSync(process.env.DB_SSL_CA, "utf8");
  } else if (fs.existsSync("/etc/ssl/certs/ca-certificates.crt")) {
    sslConfig.ca = fs.readFileSync(
      "/etc/ssl/certs/ca-certificates.crt",
      "utf8",
    );
  }

  return sslConfig;
}

const db = mysql.createPool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT || process.env.PORT || 3306),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  ssl: buildSslConfig(),
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  multipleStatements: true,
  dateStrings: true, // datas voltam como texto AAAA-MM-DD, sem erro de fuso
});

module.exports = db;
