const express = require('express');
const router = express.Router();
const sql = require('mssql');
const connectToDb = require('../db');

// 🔹 CREAR NUEVO
router.post('/', async (req, res) => {
  const {
    userTipo,
    CasoID,
    UsuarioID,
    TipoServicio,
    Notas,
    Anexos,
    NombreUnico
  } = req.body;

  // Validación mínima
  if (!CasoID || !UsuarioID || !TipoServicio || !Notas) {
    return res.status(400).send('Faltan campos requeridos');
  }

  try {
    const pool = await connectToDb();
    await pool.request()
      .input('CasoID', sql.Int, CasoID)
      .input('UsuarioID', sql.Int, UsuarioID)
      .input('TipoServicio', sql.VarChar(100), TipoServicio)
      .input('Notas', sql.VarChar(2000), Notas)
      .input('Anexos', sql.VarChar(500), Anexos)
      .input('NombreUnico', sql.VarChar(200), NombreUnico)
      .query(`
    INSERT INTO Seguimientos (
        CasoID, UsuarioID, TipoServicio, Notas, Anexos, NombreUnico
    )
    VALUES (
      @CasoID, @UsuarioID, @TipoServicio, @Notas, @Anexos, @NombreUnico
    )
  `)

    await pool.request()
      .input('mensaje', sql.VarChar(100), "Se ha creado un nuevo seguimiento para el caso #" + CasoID + ".")
      .input('tipo', sql.VarChar(100), userTipo)
      .input('UsuarioID', sql.Int, UsuarioID)
      .query(`
            INSERT INTO notificaciones (
                mensaje, tipo, userId 
            )
            VALUES (
                @mensaje, @tipo, @UsuarioID
            )
      `);

    res.status(200).json({ message: '✅ insertado correctamente' });
  } catch (err) {
    console.error('❌ Error al insertar:', err);
    res.status(500).send('Error en el servidor');
  }
});

// 🔹 OBTENER CASO POR ID
router.get('/:id', async (req, res) => {
  const { id } = req.params;

  try {
    const pool = await connectToDb();
    const result = await pool.request()
      .input('id', sql.Int, id)
      .query(`SELECT s.*, u.Name as userName
        FROM Seguimientos AS s
        INNER JOIN Users AS u
            ON s.UsuarioID = u.UserID
        WHERE s.CasoID = @id`);
    if (result.recordset.length === 0) {
      return res.status(404).send('Caso no encontrado');
    }

    res.status(200).json(result.recordset);
  } catch (err) {
    console.error('❌ Error al obtener caso:', err);
    res.status(500).send('Error en el servidor');
  }
});

// 🔹 ACTUALIZAR seguimiento POR ID
router.put('/:id', async (req, res) => {
  const { id } = req.params;
  const {
    TipoServicio,
    Notas,
    CasoID,
    userTipo,
    userId
  } = req.body;
  // Validación mínima
  if (!TipoServicio || !Notas) {
    return res.status(400).send('Faltan campos requeridos');
  }

  try {
    const pool = await connectToDb();
    await pool.request()
      .input('SeguimientoID', sql.Int, id)
      .input('TipoServicio', sql.VarChar(100), TipoServicio)
      .input('Notas', sql.VarChar(2000), Notas)
      .query(`
        UPDATE Seguimientos SET
            TipoServicio = @TipoServicio,
            Notas = @Notas
        WHERE SeguimientoID = @SeguimientoID
      `);

    await pool.request()
      .input('mensaje', sql.VarChar(100), "Se ha actualizado el seguimiento #" + id + " del caso #" + CasoID + ".")
      .input('tipo', sql.VarChar(100), userTipo)
      .input('userId', sql.Int, userId)
      .query(`
            INSERT INTO notificaciones (
                mensaje, tipo, userId 
            )
            VALUES (
                @mensaje, @tipo, @userId
            )
      `);

    res.status(200).json({ message: '✅ actualizado correctamente' });
  } catch (err) {
    console.error('❌ Error al actualizar caso:', err);
    res.status(500).send('Error en el servidor');
  }
});

// 🔹 ELIMINAR CASO POR ID
router.delete('/:id', async (req, res) => {
  const { id } = req.params;

  try {
    const pool = await connectToDb();
    const result = await pool.request()
      .input('SeguimientoID', sql.Int, id)
      .query('DELETE FROM Seguimientos WHERE SeguimientoID = @SeguimientoID');

    if (result.rowsAffected[0] === 0) {
      return res.status(404).send('No encontrado');
    }

    res.status(200).json({ message: '✅ Eliminado correctamente' });
  } catch (err) {
    console.error('❌ Error al eliminar:', err);
    res.status(500).send('Error en el servidor');
  }
});

module.exports = router;
