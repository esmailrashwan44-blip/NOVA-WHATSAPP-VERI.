const form = document.getElementById('form');
const input = document.getElementById('phone');
const result = document.getElementById('result');
const submit = document.getElementById('submit');

function showResult(title, message, details, success) {
  result.replaceChildren();
  const h = document.createElement('h3');
  h.style.color = success ? '#19e58b' : '#ff8585';
  h.textContent = title;

  const p = document.createElement('p');
  p.textContent = message;

  const d = document.createElement('p');
  d.textContent = details || '';

  result.append(h, p, d);
  result.style.display = 'block';
}

form.addEventListener('submit', async e => {
  e.preventDefault();
  submit.disabled = true;
  submit.textContent = 'جاري الفحص...';

  try {
    const response = await fetch('/api/check', {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({phone: input.value})
    });

    const data = await response.json();

    if (!response.ok) throw new Error(data.message);

    showResult(
      data.title,
      data.message,
      data.details || '',
      data.valid
    );

    loadStats();
  } catch (error) {
    showResult('حدث خطأ', error.message || 'تعذر الاتصال بالخادم', '', false);
  } finally {
    submit.disabled = false;
    submit.textContent = 'ابدأ الفحص الآن';
  }
});

async function loadStats() {
  try {
    const response = await fetch('/api/stats');
    const data = await response.json();
    document.getElementById('total').textContent = data.total;
    document.getElementById('valid').textContent = data.valid;
    document.getElementById('invalid').textContent = data.invalid;
  } catch {}
}

loadStats();
