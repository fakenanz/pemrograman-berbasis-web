const express = require("express");
const sqlite3 = require("sqlite3").verbose();
const path = require("path");

const app = express();
const PORT = 3000;

// Konfigurasi EJS
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

// Membaca data dari form
app.use(express.urlencoded({ extended: true }));

// Mengakses file CSS
app.use(express.static(path.join(__dirname, "public")));

// Koneksi database SQLite
const db = new sqlite3.Database(
    path.join(__dirname, "carsweb.db"),
    (err) => {
        if (err) {
            console.error("Gagal membuka database:", err.message);
        } else {
            console.log("Berhasil terhubung ke database SQLite!");
        }
    }
);

// READ: menampilkan semua mobil
// SEARCH: mencari berdasarkan nama, merek, atau model
app.get("/", (req, res) => {
    const search = req.query.search || "";

    const sql = `
        SELECT * FROM tbcars
        WHERE carname LIKE ?
           OR carbrand LIKE ?
           OR carmodel LIKE ?
        ORDER BY id
    `;

    const keyword = `%${search}%`;

    db.all(sql, [keyword, keyword, keyword], (err, cars) => {
        if (err) {
            return res.status(500).send("Gagal mengambil data mobil.");
        }

        res.render("index", {
            cars: cars,
            search: search
        });
    });
});

 // CREATE: menampilkan formulir tambah mobil
app.get("/cars/add", (req, res) => {
    res.render("add");
});

// CREATE: menyimpan mobil baru ke database
app.post("/cars/add", (req, res) => {
    const { carname, carbrand, carmodel, carprice } = req.body;

    if (
        !carname?.trim() ||
        !carbrand?.trim() ||
        !carmodel?.trim() ||
        !carprice?.trim()
    ) {
        return res.status(400).send("Semua kolom wajib diisi.");
    }

    const sql = `
        INSERT INTO tbcars (carname, carbrand, carmodel, carprice)
        VALUES (?, ?, ?, ?)
    `;

    db.run(
        sql,
        [
            carname.trim(),
            carbrand.trim(),
            carmodel.trim(),
            carprice.trim()
        ],
        (err) => {
            if (err) {
                return res.status(500).send("Gagal menambahkan mobil.");
            }

            res.redirect("/");
        }
    );
});

 // UPDATE: menampilkan formulir edit mobil
app.get("/cars/edit/:id", (req, res) => {
    const sql = "SELECT * FROM tbcars WHERE id = ?";

    db.get(sql, [req.params.id], (err, car) => {
        if (err) {
            return res.status(500).send("Gagal mengambil data mobil.");
        }

        if (!car) {
            return res.status(404).send("Data mobil tidak ditemukan.");
        }

        res.render("edit", { car: car });
    });
});

// UPDATE: menyimpan perubahan mobil
app.post("/cars/edit/:id", (req, res) => {
    const { carname, carbrand, carmodel, carprice } = req.body;

    if (
        !carname?.trim() ||
        !carbrand?.trim() ||
        !carmodel?.trim() ||
        !carprice?.trim()
    ) {
        return res.status(400).send("Semua kolom wajib diisi.");
    }

    const sql = `
        UPDATE tbcars
        SET carname = ?, carbrand = ?, carmodel = ?, carprice = ?
        WHERE id = ?
    `;

    db.run(
        sql,
        [
            carname.trim(),
            carbrand.trim(),
            carmodel.trim(),
            carprice.trim(),
            req.params.id
        ],
        function (err) {
            if (err) {
                return res.status(500).send("Gagal mengubah data mobil.");
            }

            if (this.changes === 0) {
                return res.status(404).send("Data mobil tidak ditemukan.");
            }

            res.redirect("/");
        }
    );
});

 // DELETE: menghapus data mobil
app.post("/cars/delete/:id", (req, res) => {
    const sql = "DELETE FROM tbcars WHERE id = ?";

    db.run(sql, [req.params.id], function (err) {
        if (err) {
            return res.status(500).send("Gagal menghapus data mobil.");
        }

        if (this.changes === 0) {
            return res.status(404).send("Data mobil tidak ditemukan.");
        }

        res.redirect("/");
    });
});

// Menjalankan server
app.listen(PORT, () => {
    console.log(`Server berjalan di http://localhost:${PORT}`);
});