const { Pool } = require('pg');
const dbConfig = require('../config/db.config');
const { generateCSV } = require('../utils/csvGenerator');

const pool = new Pool(dbConfig);

async function getMeters(req, res) {
  try {
    const result = await pool.query('SELECT id, name FROM public.table_meter ORDER BY name');
    res.json(result.rows);
  } catch (err) {
    console.error('DB Error (getMeters):', err);
    res.status(500).json({ error: 'Failed to fetch meters' });
  }
}

// ... rest of the file unchanged ...

async function getMeterData(req, res) {
  const { meterId, from, to } = req.query;

  if (!meterId || !from || !to) {
    return res.status(400).json({ error: 'Missing parameters' });
  }

  const tableName = `public.table_pc_1_meter_${meterId}_minute_wise_data`;

  try {
    // ---- 1. Verify table exists -------------------------------------------------
    const tableCheck = await pool.query(
      `SELECT to_regclass($1) as exists_table`, [tableName]
    );
    if (!tableCheck.rows[0].exists_table) {
      return res.status(404).json({ error: 'Table not found for this meter' });
    }

    // ---- 2. SELECT time_stamp AS TEXT (formatted) -------------------------------
    const query = `
      SELECT 
        id, data_count,
        TO_CHAR(time_stamp, 'YYYY-MM-DD HH24:MI:SS') AS time_stamp,
        v12, v23, v31, i1, i2, i3, kw, kva, kvar, pf, hz,
        kwh, kvah, delta_kwh, kw_avg, p_flag, l_flag,
        current_state_minutes, predicted_total_energy_consumption, cumulative_kwh_cons
      FROM ${tableName}
      WHERE time_stamp >= $1
        AND time_stamp <= $2
      ORDER BY time_stamp
    `;

    const result = await pool.query(query, [from, to]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'No data found in selected range' });
    }

    // ---- 3. Generate CSV (no formatting needed – time_stamp is already string) ---
    const csv = generateCSV(result.rows);
    const safeFrom = from.replace(/:/g, '-');
    const safeTo = to.replace(/:/g, '-');
    const filename = `meter_${meterId}_data_${safeFrom}_to_${safeTo}.csv`;

    res.header('Content-Type', 'text/csv');
    res.attachment(filename);
    res.send(csv);
  } catch (err) {
    console.error('DB Error (getMeterData):', err);
    res.status(500).json({ error: 'Database query failed' });
  }
}

module.exports = { getMeters, getMeterData };