import mysql from "mysql2";

export const databaseOptions = {
    host: process.env.DB_HOST ?? "localhost",
    user: process.env.DB_USER ?? "root",
    password: process.env.DB_PASSWORD ?? "",
    database: process.env.DB_NAME ?? "pawzy",
    port: Number(process.env.DB_PORT ?? 3306),
};

const db = mysql.createConnection(databaseOptions);

db.connect((err) => {
    if (err) {
        console.log("Database connection failed:", err);
        return;
    }

    console.log("Connected to MySQL database!");
});

export default db;