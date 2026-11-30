const path = require("path");
const mysql = require("mysql2/promise");

// .env fica na raiz do projeto (src/config -> ../../.env)
require("dotenv").config({ path: path.join(__dirname, "..", "..", ".env") });

const db = mysql.createPool({
  host: process.env.DB_HOST,
  port: Number(process.env.PORT || 3306),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  multipleStatements: true,
  dateStrings: true, // datas voltam como texto AAAA-MM-DD, sem erro de fuso
});

module.exports = db;
