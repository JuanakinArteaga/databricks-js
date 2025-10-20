const { DatabricksService } = require('../src/index');

async function runExamples() {
  const databricks = new DatabricksService();

  try {
    // Ejemplo 1: Consulta con filtros
    console.log('1. Consulta con filtros:');
    const filteredData = await databricks.executeQueryAndWait(`
      SELECT *
      FROM workspace.bronze.attendee_meetings
      WHERE created_at >= current_date() - INTERVAL 30 DAYS
      LIMIT 10
    `);
    console.table(filteredData.data_array || []);

    // Ejemplo 2: Consulta de agregación
    console.log('\n2. Consulta de agregación:');
    const aggregatedData = await databricks.executeQueryAndWait(`
      SELECT 
        participante,
        COUNT(*) as total,
        AVG(duracion_min) as promedio
      FROM workspace.silver.google_calendar 
      GROUP BY participante
      ORDER BY total DESC
    `);
    console.table(aggregatedData.data_array || []);

    // Ejemplo 3: Crear tabla temporal (si tienes permisos)
    console.log('\n3. Creando tabla temporal:');
    const createTable = await databricks.executeQueryAndWait(`
      CREATE OR REPLACE TEMPORARY VIEW temp_example AS
      SELECT 
        current_timestamp() as timestamp,
        rand() as random_value
    `);
    console.log('Tabla temporal creada');

    // Consultar la tabla temporal
    const tempData = await databricks.executeQueryAndWait(`
      SELECT * FROM temp_example
    `);
    console.table(tempData.data_array || []);

  } catch (error) {
    console.error('Error en ejemplos:', error.message);
  }
}

runExamples();