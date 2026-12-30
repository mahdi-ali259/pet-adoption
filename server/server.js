import express from "express";
import cors from "cors";
import db, { databaseOptions } from "./config.js";
import multer from "multer";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import session from "express-session";
import createMySQLStore from "express-mysql-session";
import { randomBytes } from "node:crypto";

const app = express();
const isProduction = process.env.NODE_ENV === "production";
const sessionSecret = process.env.SESSION_SECRET;

if (isProduction && !sessionSecret?.trim()) {
    throw new Error("SESSION_SECRET is required in production");
}

if (isProduction) {
    // Railway's public HTTP edge terminates HTTPS and sets X-Forwarded-Proto.
    app.set("trust proxy", 1);
}

const allowedOrigins = [
    "http://localhost:3000",
    "https://mahdi-ali259.github.io"
];

app.use(cors({
    origin: allowedOrigins,
    credentials: true
}));

// Check the origin before any write reaches the session or route handlers.
app.use((req, res, next) => {
    if (["GET", "HEAD", "OPTIONS"].includes(req.method)) {
        return next();
    }

    const origin = req.get("Origin");
    if ((!origin && isProduction) || (origin && !allowedOrigins.includes(origin))) {
        return res.status(403).json({ message: "Request origin is not allowed" });
    }

    next();
});

app.use(express.json());

// Use persistent sessions in production and keep local development unchanged.
let sessionStore;
if (isProduction) {
    const MySQLStore = createMySQLStore(session);
    sessionStore = new MySQLStore(databaseOptions);
    await sessionStore.onReady();
}

const sessionCookieName = "connect.sid";
const sessionCookieOptions = {
    path: "/",
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? "none" : "lax",
    partitioned: isProduction
};

app.use(session({
    name: sessionCookieName,
    store: sessionStore,
    secret: sessionSecret || randomBytes(32).toString("hex"),
    resave: false,
    saveUninitialized: false,
    cookie: sessionCookieOptions
}));

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const uploadFolder = path.join(__dirname, "uploads");

if (!fs.existsSync(uploadFolder)) {
    fs.mkdirSync(uploadFolder);
}

app.use("/uploads", express.static(uploadFolder));

// Multer storage configuration
const storage = multer.diskStorage({

    // Where to save uploaded images
    destination: (req, file, cb) => {
        cb(null, uploadFolder);
    },

    // What to name the uploaded image
    filename: (req, file, cb) => {
        const extension = path.extname(file.originalname).toLowerCase();

        const uniqueName =
            Date.now() + "-" + Math.round(Math.random() * 1E9) + extension;

        cb(null, uniqueName);
    }

});

// Accept image files only
const fileFilter = (req, file, cb) => {

    if (file.mimetype.startsWith("image/")) {
        cb(null, true);
    } else {
        cb(new Error("Only image files are allowed!"));
    }

};

// Configure Multer
const upload = multer({
    storage: storage,
    fileFilter: fileFilter,
    limits: {
        fileSize: 5 * 1024 * 1024
    }
});

// Test API
app.get("/", (req, res) => {
    res.send("Pawzy API is running!");
});

// POST API: Register a new user
app.post("/signup", (req, res) => {

    const { full_name, email, password } = req.body;

    // Check required fields
    if (!full_name || !email || !password) {
        return res.status(400).json({
            message: "Please fill in all required fields"
        });
    }

    const q = `
        INSERT INTO users (full_name, email, password)
        VALUES (?, ?, ?)
    `;

    const values = [
        full_name,
        email,
        password
    ];

    db.query(q, values, (err, result) => {

        if (err) {
            if (err.code === "ER_DUP_ENTRY") {
                return res.status(409).json({
                    message: "Email already exists"
                });
            }

            return res.status(500).json({
                message: "Error registering user"
            });
        }

        return res.status(201).json({
            message: "User registered successfully!",
            userId: result.insertId
        });
    });
});

// POST API: Login
app.post("/login", (req, res) => {

    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({
            message: "Please fill in all required fields"
        });
    }

    const q = `
        SELECT id, full_name, email, role, password
        FROM users
        WHERE email = ?
    `;

    db.query(q, [email], (err, data) => {

        if (err) {
            return res.status(500).json({
                message: "Error logging in"
            });
        }

        if (data.length === 0 || data[0].password !== password) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        req.session.regenerate((err) => {

            if (err) {
                return res.status(500).json({
                    message: "Session error"
                });
            }

            req.session.userId = data[0].id;
            req.session.role = data[0].role;

            return res.status(200).json({
                message: "Login successful!",
                user: {
                    id: data[0].id,
                    full_name: data[0].full_name,
                    email: data[0].email,
                    role: data[0].role
                }
            });
        });
    });
});

// GET API: Get all pets
app.get("/pets", (req, res) => {

    const q = `
        SELECT * FROM pets
        WHERE status = 'available'
        ORDER BY id ASC
    `;

    db.query(q, (err, data) => {

        if (err) {
            console.log(err);

            return res.status(500).json({
                message: "Error retrieving pets"
            });
        }

        return res.json(data);
    });
});

// GET API: Get one pet by ID
app.get("/pets/:id", (req, res) => {

    const petId = req.params.id;

    const q = `
        SELECT * FROM pets
        WHERE id = ?
        AND status = 'available'
    `;

    db.query(q, [petId], (err, data) => {

        if (err) {
            console.log(err);

            return res.status(500).json({
                message: "Error retrieving pet"
            });
        }

        if (data.length === 0) {
            return res.status(404).json({
                message: "Pet not found"
            });
        }

        return res.json(data[0]);
    });
});

// Check if the user is logged in
const checkLogin = (req, res, next) => {

    if (!req.session.userId) {
        return res.status(401).json({
            message: "Please login first"
        });
    }

    next();
};

// POST API: Add a new pet
app.post("/pets", checkLogin, upload.single("image"), (req, res) => {

    const {
        name,
        type,
        age,
        gender,
        location,
        breed,
        short_description,
        full_description
    } = req.body;

    // Check required fields
    if (!name || !type || !age || !gender ||
        !location || !full_description || !req.file) {

        if (req.file) {
            fs.unlinkSync(req.file.path);
        }

        return res.status(400).json({
            message: "Please fill in all required fields and select an image"
        });
    }

    const image_path = req.file.filename;

    const submitted_by = req.session.userId;

    const q = `
        INSERT INTO pets
        (submitted_by, name, type, age, gender, location,
        breed, short_description, full_description, image_path)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

    const values = [
        submitted_by,
        name,
        type,
        age,
        gender,
        location,
        breed || null,
        short_description || null,
        full_description,
        image_path
    ];

    db.query(q, values, (err, result) => {

        if (err) {
            console.log(err);

            fs.unlinkSync(req.file.path);

            return res.status(500).json({
                message: "Error adding pet"
            });
        }

        return res.status(201).json({
            message: "Pet added successfully!",
            petId: result.insertId,
            image_path: image_path
        });
    });
});

// PUT API: Update a pet
app.put("/pets/:id", checkLogin, upload.single("image"), (req, res) => {

    const petId = req.params.id;
    const userId = req.session.userId;
    const role = req.session.role;

    const {
        name,
        type,
        age,
        gender,
        location,
        breed,
        short_description,
        full_description
    } = req.body;

    if (!name || !type || !age || !gender ||
        !location || !full_description) {

        if (req.file) {
            fs.unlinkSync(req.file.path);
        }

        return res.status(400).json({
            message: "Please fill in all required fields"
        });
    }

    const image_path = req.file ? req.file.filename : null;

    const q = `
        UPDATE pets
        SET name = ?, type = ?, age = ?,
            gender = ?, location = ?, breed = ?,
            short_description = ?, full_description = ?,
            image_path = COALESCE(?, image_path)
        WHERE id = ?
        AND (submitted_by = ? OR ? = 'admin')
    `;

    const values = [
        name,
        type,
        age,
        gender,
        location,
        breed || null,
        short_description || null,
        full_description,
        image_path,
        petId,
        userId,
        role
    ];

    db.query(q, values, (err, result) => {

        if (err) {
            console.log(err);

            if (req.file) {
                fs.unlinkSync(req.file.path);
            }

            return res.status(500).json({
                message: "Error updating pet"
            });
        }

        if (result.affectedRows === 0) {

            if (req.file) {
                fs.unlinkSync(req.file.path);
            }

            return res.status(404).json({
                message: "Pet not found or permission denied"
            });
        }

        return res.status(200).json({
            message: "Pet updated successfully!"
        });
    });
});

// DELETE API: Delete a pet
app.delete("/pets/:id", checkLogin, (req, res) => {

    const petId = req.params.id;
    const userId = req.session.userId;
    const role = req.session.role;

    const q = `
        DELETE FROM pets
        WHERE id = ?
        AND (submitted_by = ? OR ? = 'admin')
    `;

    db.query(q, [petId, userId, role], (err, result) => {

        if (err) {

            if (err.code === "ER_ROW_IS_REFERENCED_2") {
                return res.status(409).json({
                    message: "Cannot delete a pet with adoption requests"
                });
            }

            console.log(err);

            return res.status(500).json({
                message: "Error deleting pet"
            });
        }

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Pet not found or permission denied"
            });
        }

        return res.status(200).json({
            message: "Pet deleted successfully!"
        });
    });
});

// POST API: Add favourite
app.post("/favourites", checkLogin, (req, res) => {

    const userId = req.session.userId;
    const { pet_id } = req.body;

    if (!pet_id) {
        return res.status(400).json({
            message: "Pet ID is required"
        });
    }

    const q = `
        INSERT INTO favourites (user_id, pet_id)
        VALUES (?, ?)
    `;

    db.query(q, [userId, pet_id], (err, result) => {

        if (err) {

            if (err.code === "ER_DUP_ENTRY") {
                return res.status(409).json({
                    message: "Pet already in favourites"
                });
            }

            if (err.code === "ER_NO_REFERENCED_ROW_2") {
                return res.status(404).json({
                    message: "Pet not found"
                });
            }

            return res.status(500).json({
                message: "Error adding favourite"
            });
        }

        return res.status(201).json({
            message: "Pet added to favourites successfully!"
        });
    });
});

// GET API: Get user favourites
app.get("/favourites", checkLogin, (req, res) => {

    const userId = req.session.userId;

    const q = `
        SELECT pets.*
        FROM favourites
        INNER JOIN pets
        ON favourites.pet_id = pets.id
        WHERE favourites.user_id = ?
        AND pets.status = 'available'
    `;

    db.query(q, [userId], (err, data) => {

        if (err) {
            console.log(err);

            return res.status(500).json({
                message: "Error retrieving favourites"
            });
        }

        return res.json(data);
    });
});

// DELETE API: Remove favourite
app.delete("/favourites/:pet_id", checkLogin, (req, res) => {

    const userId = req.session.userId;
    const petId = req.params.pet_id;

    const q = `
        DELETE FROM favourites
        WHERE user_id = ? AND pet_id = ?
    `;

    db.query(q, [userId, petId], (err, result) => {

        if (err) {
            console.log(err);

            return res.status(500).json({
                message: "Error removing favourite"
            });
        }

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Favourite not found"
            });
        }

        return res.json({
            message: "Pet removed from favourites successfully!"
        });
    });
});

// POST API: Submit adoption request
app.post("/adoption-requests", checkLogin, (req, res) => {

    const userId = req.session.userId;
    const { pet_id } = req.body;

    if (!pet_id) {
        return res.status(400).json({
            message: "Pet ID is required"
        });
    }

    const q = `
        INSERT INTO adoption_requests (user_id, pet_id)
        SELECT ?, id
        FROM pets
        WHERE id = ?
        AND status = 'available'
        AND (submitted_by IS NULL OR submitted_by != ?)
    `;

    db.query(q, [userId, pet_id, userId], (err, result) => {

        if (err) {

            if (err.code === "ER_DUP_ENTRY") {
                return res.status(409).json({
                    message: "You already requested this pet"
                });
            }

            return res.status(500).json({
                message: "Error submitting adoption request"
            });
        }

        if (result.affectedRows === 0) {
            return res.status(400).json({
                message: "Pet unavailable or belongs to you"
            });
        }

        return res.status(201).json({
            message: "Adoption request submitted successfully!",
            requestId: result.insertId
        });
    });
});

// GET API: Get all adoption requests for admin
app.get("/adoption-requests", checkLogin, (req, res) => {

    if (req.session.role !== "admin") {
        return res.status(403).json({
            message: "Access denied"
        });
    }

    const q = `
        SELECT adoption_requests.id,
               users.full_name,
               users.email,
               pets.name AS pet_name,
               adoption_requests.status,
               adoption_requests.created_at
        FROM adoption_requests
        INNER JOIN users
        ON adoption_requests.user_id = users.id
        INNER JOIN pets
        ON adoption_requests.pet_id = pets.id
    `;

    db.query(q, (err, data) => {

        if (err) {
            console.log(err);

            return res.status(500).json({
                message: "Error retrieving adoption requests"
            });
        }

        return res.json(data);
    });
});

// PUT API: Approve or reject adoption request
app.put("/adoption-requests/:id", checkLogin, (req, res) => {

    const requestId = req.params.id;
    const { status } = req.body;

    if (req.session.role !== "admin") {
        return res.status(403).json({
            message: "Access denied"
        });
    }

    if (status !== "approved" && status !== "rejected") {
        return res.status(400).json({
            message: "Invalid status"
        });
    }

    let q;

    if (status === "approved") {

        q = `
            UPDATE adoption_requests
            INNER JOIN pets
            ON adoption_requests.pet_id = pets.id
            SET adoption_requests.status = 'approved',
                pets.status = 'adopted'
            WHERE adoption_requests.id = ?
            AND adoption_requests.status = 'pending'
            AND pets.status = 'available'
        `;

    } else {

        q = `
            UPDATE adoption_requests
            SET status = 'rejected'
            WHERE id = ?
            AND status = 'pending'
        `;
    }

    db.query(q, [requestId], (err, result) => {

        if (err) {
            console.log(err);

            return res.status(500).json({
                message: "Error updating request"
            });
        }

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Request unavailable or already processed"
            });
        }

        return res.json({
            message: "Request updated successfully!"
        });
    });
});

// POST API: Send contact message
app.post("/contact", (req, res) => {

    const { full_name, email, subject, message } = req.body;

    if (!full_name || !email || !message) {
        return res.status(400).json({
            message: "Please fill in all required fields"
        });
    }

    const q = `
        INSERT INTO contact_messages
        (full_name, email, subject, message)
        VALUES (?, ?, ?, ?)
    `;

    const values = [
        full_name,
        email,
        subject || null,
        message
    ];

    db.query(q, values, (err, result) => {

        if (err) {
            console.log(err);

            return res.status(500).json({
                message: "Error sending message"
            });
        }

        return res.status(201).json({
            message: "Message sent successfully!"
        });
    });
});

// POST API: Logout
app.post("/logout", checkLogin, (req, res) => {

    req.session.destroy((err) => {

        if (err) {
            return res.status(500).json({
                message: "Error logging out"
            });
        }

        res.clearCookie(sessionCookieName, sessionCookieOptions);
        return res.json({
            message: "Logout successful!"
        });
    });
});

// Handle upload errors
app.use((err, req, res, next) => {

    if (err instanceof multer.MulterError) {
        return res.status(400).json({
            message: err.message
        });
    }

    if (err) {
        return res.status(400).json({
            message: err.message
        });
    }

    next();
});

const port = Number(process.env.PORT ?? 5001);
app.listen(port, () => {
    console.log(`Server is running on port ${port}`);
});