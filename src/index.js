const DatabricksService = require('./services/databricksService');

async function main() {
  try {
    const databricks = new DatabricksService();
    
    console.log('🔌 Conectando a Databricks...');
    
    // Ejemplo 1: Listar tablas
    console.log('\n📊 Listando tablas disponibles:');
    const tables = await databricks.listTables();
    console.log('Tablas:', tables);
    
    // Ejemplo 2: Consulta simple
    console.log('\n🔍 Ejecutando consulta de prueba:');
    const result = await databricks.executeQueryAndWait(`
      SELECT 1 as id, 'Hola Databricks' as mensaje
      UNION ALL
      SELECT 2 as id, 'Desde Node.js' as mensaje
    `);
    
    console.log('Resultado de la consulta:');
    console.table(result.data_array || []);
    
    // Ejemplo 3: Consulta con datos de ejemplo (si hay tablas)
    if (tables.data_array && tables.data_array.length > 0) {
      const firstTable = tables.data_array[0][1]; // [database, tableName]
      console.log(`\n📋 Esquema de la tabla ${firstTable}:`);
      const schema = await databricks.getTableSchema(firstTable);
      console.table(schema.data_array || []);
    }
    
  } catch (error) {
    console.error('❌ Error en la aplicación:', error.message);
    process.exit(1);
  }
}

// Ejecutar si es el archivo principal
if (require.main === module) {
  main();
}

module.exports = { DatabricksService };