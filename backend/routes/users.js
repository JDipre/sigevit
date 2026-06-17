const express = require('express');
const router = express.Router();
const sql = require('mssql');
const connectToDb = require('../db');
const bcrypt = require('bcrypt'); // para encriptar contraseña

// 🔹 REGISTRAR NUEVO USUARIO
router.post('/', async (req, res) => {
    const { Name, Email, Password, Role, Status } = req.body;

    if (!Name || !Password || !Email || !Role || !Status) {
        return res.status(400).send('Faltan campos requeridos');
    }
    const name = Name.trim();
    const email = Email.trim().toLowerCase();
    const password = Password ? Password.trim() : '';

    try {
        const pool = await connectToDb();

        // verificar si el correo ya existe
        const existingUser = await pool.request()
            .input('Email', sql.VarChar(100), email)
            .query('SELECT * FROM users WHERE Email = @Email');
        if (existingUser.recordset.length > 0) {
            return res.status(400).send('El correo ya está registrado');
        }

        // encriptar contraseña
        const hashedPassword = await bcrypt.hash(password, 10);

        await pool.request()
            .input('Name', sql.VarChar(100), name)
            .input('Email', sql.VarChar(100), email)
            .input('Role', sql.VarChar(50), Role)
            .input('Status', sql.Bit, Status)
            .input('Password', sql.VarChar(200), hashedPassword)
            .query(`
                INSERT INTO users (Name, Email, Role, Status, Password)
                VALUES (@Name, @Email, @Role, @Status, @Password)
            `);

        res.status(200).json({ message: '✅ Usuario registrado correctamente' });
    } catch (err) {
        console.error('❌ Error al registrar usuario:', err);
        res.status(500).send('Error en el servidor');
    }
});

// 🔹 Actualizar USUARIO
router.put('/:id', async (req, res) => {
    const { id } = req.params;

    const { Name, Email, Password, Role, Status } = req.body;

    if (!Name || !Email || !Role || !Status) {
        return res.status(400).send('Faltan campos requeridos');
    }

    const name = Name.trim();
    const email = Email.trim().toLowerCase();
    const password = Password ? Password.trim() : '';

    try {
        const pool = await connectToDb();

        await pool.request()
            .input('id', sql.Int, id)
            .input('Name', sql.VarChar(100), name)
            .input('Email', sql.VarChar(100), email)
            .input('Role', sql.VarChar(50), Role)
            .input('Status', sql.Bit, Status)
            .query(`
                 UPDATE Users SET
                    Name = @Name,
                    Email = @Email,
                    Role = @Role,
                    Status = @Status
                 WHERE UserID = @id
               `);

        if (password != '') {
            // encriptar contraseña
            const hashedPassword = await bcrypt.hash(password, 10);
            console.log(password, hashedPassword);
            await pool.request()
                .input('id', sql.Int, id)
                .input('Password', sql.VarChar(200), hashedPassword)
                .query(`
                 UPDATE Users SET
                    Password = @Password
                 WHERE UserID = @id
               `);
        }

        res.status(200).json({ message: '✅ Actualizado correctamente' });
    } catch (err) {
        console.error('❌ Error al registrar usuario:', err);
        res.status(500).send('Error en el servidor');
    }
});

// 🔹 LOGIN
router.post('/login', async (req, res) => {
    const { correo, password } = req.body;

    if (!correo || !password) {
        return res.status(400).send('Faltan campos requeridos');
    }

    try {
        const pool = await connectToDb();

        const result = await pool.request()
            .input('Email', sql.VarChar(100), correo)
            .query('SELECT * FROM users WHERE Email = @Email AND Status = 1');

        if (result.recordset.length === 0) {
            return res.status(401).send('Usuario o contraseña incorrectos');
        }

        const user = result.recordset[0];
        // comparar contraseña
        const validPassword = await bcrypt.compare(password, user.Password);
        if (!validPassword) {
            return res.status(401).send('Usuario o contraseña incorrectos');
        }

        // Aquí puedes generar un JWT o devolver un token
        res.status(200).json({
            id: user.UserID,
            name: user.Name,
            email: user.Email,
            role: user.Role,
            status: user.Status,
            image: user.Image || null
        });
    } catch (err) {
        console.error('❌ Error en login:', err);
        res.status(500).send('Error en el servidor');
    }
});

// 🔹 OBTENER TODOS LOS USUARIOS
router.get('/', async (req, res) => {
    try {
        const pool = await connectToDb();
        const result = await pool.request().query('SELECT * FROM users');
        res.status(200).json(result.recordset);
    } catch (err) {
        console.error('❌ Error al obtener usuarios:', err);
        res.status(500).send('Error en el servidor');
    }
});

router.post('/change-password', async (req, res) => {
    const { UserID, password, nueva } = req.body;

    if (!UserID || !password || !nueva) {
        return res.status(400).send('Faltan campos requeridos');
    }

    try {
        const pool = await connectToDb();
        const hashedPassword = await bcrypt.hash(nueva, 10);
        const hashedNuevaPassword = await bcrypt.hash(nueva, 10);

        const userRow = await pool.request()
            .input('id', sql.Int, UserID)
            .query('SELECT Password FROM users WHERE UserID = @id AND Status = 1');

        if (userRow.recordset.length === 0) {
            return res.status(401).send('Usuario no encontrado o inactivo');
        }

        const user = userRow.recordset[0];
        // comparar contraseña
        const validPassword = await bcrypt.compare(password, user.Password);
        if (!validPassword) {
            return res.status(401).send('Contraseña actual incorrecta');
        }

        const result = await pool.request()
            .input('UserID', sql.Int, UserID)
            .input('NewPassword', sql.VarChar(200), hashedNuevaPassword)
            .query(`UPDATE Users
                SET Password = @NewPassword
                WHERE UserID = @UserID
            `);

        console.log(result);

        if (result.rowsAffected[0] === 0) {
            return res.status(401).send('Contraseña actual incorrecta');
        }

        // Aquí puedes generar un JWT o devolver un token
        res.status(200).json({
            ok: true,
        });
    } catch (err) {
        console.error('❌ Error en login:', err);
        res.status(500).send('Error en el servidor');
    }
});

module.exports = router;
