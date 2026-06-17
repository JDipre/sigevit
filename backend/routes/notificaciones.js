const express = require('express');
const router = express.Router();
const sql = require('mssql');
const connectToDb = require('../db');

// 🔹 Crear NUEVO
router.post('/', async (req, res) => {
    const { mensaje, tipo, userId } = req.body;

    if (!mensaje || !tipo) {
        return res.status(400).send('Faltan campos requeridos');
    }

    try {
        const pool = await connectToDb();
        await pool.request()
            .input('mensaje', sql.VarChar(100), mensaje)
            .input('tipo', sql.VarChar(100), tipo)
            .input('userId', sql.Int, userId)
            .query(`
                INSERT INTO notificaciones (
                    mensaje, tipo, userId 
                )
                VALUES (
                    @mensaje, @tipo, @userId
                )
            `);
        res.status(200).json({ message: '✅ registrado correctamente' });
    } catch (err) {
        console.error('❌ Error al registrar usuario:', err);
        res.status(500).send('Error en el servidor');
    }
});

// 🔹 Notificaciones el usuario
router.get('/user', async (req, res) => {
    const { userId, Tipo } = req.query;
    console.log(userId, Tipo);
    if (!userId) {
        return res.status(400).send('Faltan campos requeridos');
    }

    try {
        const pool = await connectToDb();

        const result = await pool.request()
            .input('userId', sql.Int, userId)
            .input('Tipo', sql.VarChar(100), Tipo)
            .query(`SELECT
                ne.id AS estadoID,
                n.id,
                n.mensaje,
                n.fecha,
                n.tipo,
                ISNULL(ne.leido, 0) AS leido
            FROM notificaciones n
            LEFT JOIN notificacionesEstado ne
                ON n.id = ne.notificacionId AND ne.userId = @userId
            WHERE
                (@Tipo = 'Administrador' OR n.tipo = @Tipo)
            ORDER BY 
                ISNULL(ne.leido, 0) ASC,
                n.fecha DESC`
            );

        res.status(200).json(result.recordset);
    } catch (err) {
        console.error('❌ Error en login:', err);
        res.status(500).send('Error en el servidor');
    }
});

// 🔹 Notificaciones el usuario
router.get('/pendientes', async (req, res) => {
    const { userId, Tipo } = req.query;

    console.log(userId, Tipo);

    if (!userId) {
        return res.status(400).send('Faltan campos requeridos');
    }

    try {
        const pool = await connectToDb();

        const result = await pool.request()
            .input('userId', sql.Int, userId)
            .input('Tipo', sql.VarChar(100), Tipo)
            .query(`SELECT count(*) AS total
                FROM notificaciones n
                LEFT JOIN notificacionesEstado ne
                    ON n.id = ne.notificacionId AND ne.userId = @userId
                WHERE ISNULL(ne.leido, 0) = 0 AND (@Tipo = 'Administrador' OR n.tipo = @Tipo) `
            );

        res.status(200).json(result.recordset[0].total);
    } catch (err) {
        console.error('❌ Error en login:', err);
        res.status(500).send('Error en el servidor');
    }
});

router.put('/read/:id', async (req, res) => {
    const { id } = req.params;
    const { userId, notificacionId } = req.body;

    try {
        const pool = await connectToDb();

        const result = await pool.request()
            .input('id', sql.Int, id)
            .input('userId', sql.Int, userId)
            .input('notificacionId', sql.Int, notificacionId)
            .query(`IF EXISTS (SELECT 1 FROM notificacionesEstado WHERE id = @id)
                BEGIN
                    UPDATE notificacionesEstado
                    SET 
                        leido = 1
                    WHERE id = @id;
                END
                ELSE
                BEGIN
                    INSERT INTO notificacionesEstado (notificacionId, leido, userId)
                    VALUES (@notificacionId, 1, @userId);
                END`
            );
        res.status(200).json(result.recordset);
    } catch (err) {
        console.error('❌ Error en login:', err);
        res.status(500).send('Error en el servidor');
    }
});

// 🔹 OBTENER TODOS LOS USUARIOS
router.get('/historial', async (req, res) => {
    try {
        const pool = await connectToDb();
        const result = await pool.request()
            .query(`SELECT 
            n.*, u.Name as userName, u.Email, u.Role
            FROM notificaciones n
            INNER JOIN Users u
                ON n.userId = u.UserID
            ORDER BY n.fecha DESC`
            );
        res.status(200).json(result.recordset);
    } catch (err) {
        console.error('❌ Error al obtener usuarios:', err);
        res.status(500).send('Error en el servidor');
    }
});

module.exports = router;
