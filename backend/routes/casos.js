const express = require('express');
const router = express.Router();
const sql = require('mssql');
const connectToDb = require('../db');


// 🔹 CREAR NUEVO CASO
router.post('/', async (req, res) => {
  const {
    userId,
    userTipo,
    userName,
    nombre,
    apellido,
    seudonimo,
    sexo,
    nacionalidad,
    provincia,
    fechaRescate,
    resumen,
    edad,
    institucion,
    nombreCaso,
    descripcion,
    fechaNacimiento,
    responsable,
    sector,
    municipio
  } = req.body;

  // Validación mínima
  if (!nombre || !apellido || !sexo || !fechaRescate) {
    return res.status(400).send('Faltan campos requeridos');
  }

  try {
    const pool = await connectToDb();

    await pool.request()
      .input('nombre', sql.VarChar(100), nombre)
      .input('apellido', sql.VarChar(100), apellido)
      .input('seudonimo', sql.VarChar(100), seudonimo)
      .input('sexo', sql.VarChar(20), sexo)
      .input('nacionalidad', sql.VarChar(100), nacionalidad)
      .input('provincia', sql.Int, provincia)
      .input('fechaRescate', sql.Date, fechaRescate)
      .input('resumen', sql.VarChar(1000), resumen)
      .input('edad', sql.Int, edad)
      .input('institucion', sql.VarChar(150), institucion)
      .input('NombreCaso', sql.VarChar(150), nombreCaso)
      .input('descripcion', sql.VarChar(2000), descripcion)
      .input('fechaNacimiento', sql.Date, fechaNacimiento)
      .input('responsable', sql.VarChar(100), responsable)
      .input('municipio', sql.Int, municipio)
      .input('sector', sql.Numeric(18, 0), sector)
      .input('Estado', sql.VarChar(50), 'Abierto') // Estado inicial
      .query(`
        INSERT INTO casos (
          nombre, apellido, seudonimo, sexo, nacionalidad,
          provincia, fechaRescate, resumen, edad,
          institucion, NombreCaso, descripcion, fechaNacimiento, responsable, Estado, municipio, sector
        )
        VALUES (
          @nombre, @apellido, @seudonimo, @sexo, @nacionalidad,
          @provincia, @fechaRescate, @resumen, @edad, @institucion, @NombreCaso, @descripcion, @fechaNacimiento, @responsable, @Estado, @municipio, @sector
        )
      `)

    await pool.request()
      .input('mensaje', sql.VarChar(100), "'" + userName + "' Ha creado un nuevo caso: '" + nombreCaso + "'.")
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

    res.status(200).json({ message: '✅ Caso insertado correctamente' });
  } catch (err) {
    console.error('❌ Error al insertar caso:', err);
    // console.log(err.originalError)
    console.log(Object.keys(err.originalError.info.number))
    if (err.originalError.info.number == 2627)
      res.status(409).send('Ya existe un Caso con ese Nombre');
    else
      res.status(500).send('Error en el servidor');
  }
});

// 🔹 OBTENER TODOS LOS CASOS
router.get('/', async (req, res) => {
  try {
    const pool = await connectToDb();
    const result = await pool.request().query('SELECT * FROM casos ORDER BY FechaRegistro DESC');
    res.status(200).json(result.recordset);
  } catch (err) {
    console.error('❌ Error al obtener los casos:', err);
    res.status(500).send('Error en el servidor');
  }
});

// 🔹 OBTENER TODOS LOS CASOS con filtros
router.get('/filtros', async (req, res) => {
  const {
    mes,
    year,
    nombre,
    ciudad,
    sexo,
    nacionalidades,
    status
  } = req.query;

  try {
    const pool = await connectToDb();
    const result = await pool.request()
      .input('mes', sql.Int, mes || null)
      .input('year', sql.Int, year || null)
      .input('nombre', sql.VarChar(150), nombre || null)
      .input('ciudad', sql.VarChar(100), ciudad || null)
      .input('sexo', sql.VarChar(20), sexo || null)
      .input('nacionalidades', sql.VarChar(100), nacionalidades || null)
      .input('status', sql.VarChar(100), status || null)
      .query(`SELECT * FROM casos 
      WHERE (@mes IS NULL OR MONTH(fechaRescate) = @mes) 
      AND (@year IS NULL OR YEAR(fechaRescate) = @year) 
      AND (@nombre IS NULL OR NombreCaso = @nombre) 
      AND (@ciudad IS NULL OR provincia = @ciudad) 
      AND (@status IS NULL OR Estado = @status) 
      AND (@nacionalidades IS NULL OR nacionalidad = @nacionalidades) 
      AND (@sexo IS NULL OR sexo = @sexo)`);
    res.status(200).json(result.recordset);
  } catch (err) {
    console.error('❌ Error al obtener los casos:', err);
    res.status(500).send('Error en el servidor');
  }
});

// 🔹 OBTENER TODOS LOS CASOS con filtros
router.get('/names', async (req, res) => {
  try {
    const pool = await connectToDb();
    const result = await pool.request().query(`SELECT DISTINCT NombreCaso FROM casos`);
    res.status(200).json(result.recordset);
  } catch (err) {
    console.error('❌ Error al obtener los casos:', err);
    res.status(500).send('Error en el servidor');
  }
});

// 🔹 OBTENER TODOS LOS CASOS con filtros
router.get('/ciudades', async (req, res) => {
  try {
    const pool = await connectToDb();
    const result = await pool.request().query(`SELECT * FROM provincias ORDER BY provincia`);
    res.status(200).json(result.recordset);
  } catch (err) {
    console.error('❌ Error al obtener provincias:', err);
    res.status(500).send('Error en el servidor');
  }
});

// 🔹 OBTENER TODOS LOS CASOS con filtros
router.get('/municipios', async (req, res) => {
  const { provincia } = req.query
  try {
    const pool = await connectToDb();
    const result = await pool.request()
      .input('provincia', sql.Int, provincia)
      .query(`SELECT * FROM municipios WHERE provincia_id = @provincia ORDER BY municipio`);
    res.status(200).json(result.recordset);
  } catch (err) {
    console.error('❌ Error al obtener provincias:', err);
    res.status(500).send('Error en el servidor');
  }
});

// 🔹 OBTENER TODOS LOS CASOS con filtros
router.get('/sectores', async (req, res) => {
  const { municipio } = req.query
  try {
    const pool = await connectToDb();
    const result = await pool.request()
      .input('municipio', sql.Int, municipio)
      .query(`SELECT * FROM sectores WHERE municipio_id = @municipio ORDER BY sector`);
    res.status(200).json(result.recordset);
  } catch (err) {
    console.error('❌ Error al obtener provincias:', err);
    res.status(500).send('Error en el servidor');
  }
});

// 🔹 OBTENER TODOS LOS CASOS con filtros
router.get('/nacionalidades', async (req, res) => {
  try {
    const pool = await connectToDb();
    const result = await pool.request().query(`SELECT DISTINCT nacionalidad FROM casos`);
    res.status(200).json(result.recordset);
  } catch (err) {
    console.error('❌ Error al obtener los casos:', err);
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
      .query('SELECT * FROM casos WHERE CasoID = @id');

    if (result.recordset.length === 0) {
      return res.status(404).send('Caso no encontrado');
    }

    res.status(200).json(result.recordset[0]);
  } catch (err) {
    console.error('❌ Error al obtener caso:', err);
    res.status(500).send('Error en el servidor');
  }
});

// 🔹 ACTUALIZAR CASO POR ID
router.put('/:id', async (req, res) => {
  const { id } = req.params;
  const {
    userId,
    userName,
    userTipo,
    nombre,
    apellido,
    seudonimo,
    sexo,
    nacionalidad,
    provincia,
    municipio,
    sector,
    fechaRescate,
    resumen,
    edad,
    institucion,
    NombreCaso,
    Descripcion,
    fechaNacimiento,
    responsable,
    Estado,
  } = req.body;

  try {
    const pool = await connectToDb();
    await pool.request()
      .input('id', sql.Int, id)
      .input('nombre', sql.VarChar(100), nombre)
      .input('apellido', sql.VarChar(100), apellido)
      .input('seudonimo', sql.VarChar(100), seudonimo)
      .input('sexo', sql.VarChar(20), sexo)
      .input('nacionalidad', sql.VarChar(100), nacionalidad)
      .input('provincia', sql.Int, provincia)
      .input('municipio', sql.Int, municipio)
      .input('sector', sql.Numeric(18, 0), sector)
      .input('fechaRescate', sql.Date, fechaRescate)
      .input('resumen', sql.VarChar(1000), resumen)
      .input('edad', sql.Int, edad)
      .input('institucion', sql.VarChar(150), institucion)
      .input('NombreCaso', sql.VarChar(150), NombreCaso)
      .input('descripcion', sql.VarChar(2000), Descripcion)
      .input('fechaNacimiento', sql.Date, fechaNacimiento)
      .input('responsable', sql.VarChar(100), responsable)
      .input('Estado', sql.VarChar(50), Estado)
      .query(`
        UPDATE casos SET
          nombre = @nombre,
          apellido = @apellido,
          seudonimo = @seudonimo,
          sexo = @sexo,
          nacionalidad = @nacionalidad,
          provincia = @provincia,
          municipio = @municipio,
          sector = @sector,
          fechaRescate = @fechaRescate, 
          resumen = @resumen,
          edad = @edad,
          institucion = @institucion,
          NombreCaso = @NombreCaso,
          descripcion = @descripcion,
          fechaNacimiento = @fechaNacimiento,
          responsable = @responsable,
          Estado = @Estado
        WHERE CasoID = @id
      `);

    await pool.request()
      .input('mensaje', sql.VarChar(100), "El caso '" + NombreCaso + "' ha sido modificado por el usuario '" + userName + "'.")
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

    res.status(200).json({ message: '✅ Caso actualizado correctamente' });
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
      .input('id', sql.Int, id)
      .query('DELETE FROM casos WHERE CasoID = @id');

    if (result.rowsAffected[0] === 0) {
      return res.status(404).send('Caso no encontrado');
    }
    res.status(200).json({ message: '✅ Caso eliminado correctamente' });
  } catch (err) {
    console.error('❌ Error al eliminar caso:', err);
    res.status(500).send('Error en el servidor');
  }
});

module.exports = router;
