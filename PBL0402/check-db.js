const sqlite3 = require("sqlite3").verbose();

const db = new sqlite3.Database("./carsweb.db", (err) => {
    if (err) {
        console.error("Gagal membuka database:", err.message);
        return;
    }

    console.log("Database berhasil dibuka!");
});

db.all(
    "SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'",
    [],
    (err, tables) => {
        if (err) {
            console.error("Gagal membaca tabel:", err.message);
            db.close();
            return;
        }

        console.log("\nDaftar tabel:");

        if (tables.length === 0) {
            console.log("Tidak ada tabel yang ditemukan.");
        }

        tables.forEach((table) => {
            console.log(`\nTabel: ${table.name}`);

            db.all(`PRAGMA table_info("${table.name}")`, [], (err, columns) => {
                if (err) {
                    console.error(err.message);
                    return;
                }

                console.table(
                    columns.map((column) => ({
                        nama_kolom: column.name,
                        tipe_data: column.type,
                        primary_key: column.pk
                    }))
                );
            });
        });

        db.close();
    }
);