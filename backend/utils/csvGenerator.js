const { stringify } = require('csv-stringify/sync');

const columns = [
  'id', 'data_count', 'time_stamp', 'v12', 'v23', 'v31',
  'i1', 'i2', 'i3', 'kw', 'kva', 'kvar', 'pf', 'hz',
  'kwh', 'kvah', 'delta_kwh', 'kw_avg', 'p_flag', 'l_flag',
  'current_state_minutes', 'predicted_total_energy_consumption',
  'cumulative_kwh_cons'
];

function generateCSV(rows) {
  const header = columns;
  const data = rows.map(row => columns.map(col => {
    const value = row[col];
    // Only convert null/undefined to empty string
    return value == null ? '' : value;
  }));
  return stringify([header, ...data]);
}

module.exports = { generateCSV, columns };