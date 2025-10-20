const axios = require('axios');
const databricksConfig = require('../config/databricks');

class DatabricksService {
  constructor() {
    this.baseURL = `https://${databricksConfig.serverHostname}/api/2.0`;
    this.config = databricksConfig;
    
    this.client = axios.create({
      baseURL: this.baseURL,
      headers: {
        'Authorization': `Bearer ${this.config.accessToken}`,
        'Content-Type': 'application/json'
      }
    });
  }

  /**
   * Ejecuta una consulta SQL
   * @param {string} query - Consulta SQL a ejecutar
   * @returns {Promise<Object>} Resultado de la consulta
   */
  async executeQuery(query) {
    try {
      const response = await this.client.post('/sql/statements', {
        statement: query,
        warehouse_id: this.config.httpPath.split('/').pop(),
        catalog: this.config.catalog,
        schema: this.config.schema
      });

      return response.data;
    } catch (error) {
      console.error('Error ejecutando consulta:', error.response?.data || error.message);
      throw error;
    }
  }

  /**
   * Obtiene el estado de una ejecución
   * @param {string} statementId - ID de la ejecución
   * @returns {Promise<Object>} Estado de la ejecución
   */
  async getStatementStatus(statementId) {
    try {
      const response = await this.client.get(`/sql/statements/${statementId}`);
      return response.data;
    } catch (error) {
      console.error('Error obteniendo estado:', error.response?.data || error.message);
      throw error;
    }
  }

  /**
   * Ejecuta una consulta y espera por el resultado
   * @param {string} query - Consulta SQL
   * @param {number} timeout - Tiempo máximo de espera en ms (opcional)
   * @returns {Promise<Array>} Resultados de la consulta
   */
  async executeQueryAndWait(query, timeout = 30000) {
    try {
      // Ejecutar consulta
      const execution = await this.executeQuery(query);
      
      if (execution.status?.state === 'SUCCEEDED') {
        return execution.result || [];
      }

      // Si no está completo, esperar y verificar estado
      const statementId = execution.statement_id;
      const startTime = Date.now();
      
      while (Date.now() - startTime < timeout) {
        const status = await this.getStatementStatus(statementId);
        
        if (status.status?.state === 'SUCCEEDED') {
          return status.result || [];
        }
        
        if (status.status?.state === 'FAILED') {
          throw new Error(`Consulta fallida: ${status.status.error?.message}`);
        }
        
        // Esperar antes de verificar nuevamente
        await new Promise(resolve => setTimeout(resolve, 1000));
      }
      
      throw new Error('Timeout esperando por el resultado de la consulta');
    } catch (error) {
      console.error('Error en executeQueryAndWait:', error.message);
      throw error;
    }
  }

  /**
   * Lista las tablas disponibles
   * @returns {Promise<Array>} Lista de tablas
   */
  async listTables() {
    const query = `
      SHOW TABLES IN ${this.config.catalog}.${this.config.schema}
    `;
    return this.executeQueryAndWait(query);
  }

  /**
   * Obtiene información del esquema de una tabla
   * @param {string} tableName - Nombre de la tabla
   * @returns {Promise<Array>} Esquema de la tabla
   */
  async getTableSchema(tableName) {
    const query = `
      DESCRIBE TABLE ${this.config.catalog}.${this.config.schema}.${tableName}
    `;
    return this.executeQueryAndWait(query);
  }
}

module.exports = DatabricksService;