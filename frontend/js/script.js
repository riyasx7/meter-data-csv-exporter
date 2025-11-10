document.addEventListener('DOMContentLoaded', () => {
  const meterSelect = document.getElementById('meterSelect');
  const fromDate = document.getElementById('fromDate');
  const toDate = document.getElementById('toDate');
  const loading = document.getElementById('loading');
  const errorDiv = document.getElementById('error');
  const form = document.getElementById('dataForm');
  const API_URL = 'https://meter-csv-backend.onrender.com';

  // ---- Default to today, minute-rounded -------------------------------------------------
  const now = new Date();
  const roundToMinute = d => {
    d.setSeconds(0, 0);
    return d.toISOString().slice(0, 16);   // YYYY-MM-DDTHH:mm
  };
  const today = roundToMinute(new Date());
  fromDate.value = today;
  toDate.value = today;

  // ---- Load meters -------------------------------------------------------------------
  loadMeters();

  form.addEventListener('submit', handleSubmit);

  async function loadMeters() {
    try {
      meterSelect.innerHTML = '<option>Loading...</option>';
      const res = await fetch(`${API_URL}/api/meters`);
      if (!res.ok) throw new Error('Failed to load meters');
      const meters = await res.json();

      meterSelect.innerHTML = '<option value="">-- Select Meter --</option>';
      meters.forEach(m => {
        const opt = document.createElement('option');
        opt.value = m.id;
        opt.textContent = m.name;
        meterSelect.appendChild(opt);
      });
    } catch (err) {
      showError('Failed to load meters. Check console.');
      console.error(err);
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    hideError();

    const meterId = meterSelect.value;
    const from = fromDate.value;   // e.g. 2021-01-18T07:00
    const to   = toDate.value;

    if (!meterId || !from || !to) {
      showError('All fields are required');
      return;
    }
    if (from > to) {
      showError('From time cannot be later than To time');
      return;
    }

    showLoading();

    try {
      const res = await fetch(`${API_URL}/api/data?meterId=${meterId}&from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}`);
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || 'Server error');
      }

      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      const disposition = res.headers.get('content-disposition');
      const filename = disposition?.match(/filename="(.+?)"/)?.[1]
                     || `meter_${meterId}_${from}_to_${to}.csv`;
      a.download = filename;
      a.click();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      showError(err.message);
      console.error(err);
    } finally {
      hideLoading();
    }
  }

  function showLoading() {
    loading.style.display = 'block';
    document.getElementById('submitBtn').disabled = true;
  }
  function hideLoading() {
    loading.style.display = 'none';
    document.getElementById('submitBtn').disabled = false;
  }
  function showError(msg) {
    errorDiv.textContent = msg;
    errorDiv.style.display = 'block';
  }
  function hideError() {
    errorDiv.style.display = 'none';
  }
});