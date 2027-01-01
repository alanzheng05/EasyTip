const $ = (id) => document.getElementById(id);

const MAX_PEOPLE = 99;
const money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
const formatCents = (cents) => money.format(Math.round(cents) / 100);

function parseBill(text) {
    let value = text.replace(/[$\s]/g, '');
    if (!value) return 0;
    if (/^\d+,\d{1,2}$/.test(value)) value = value.replace(',', '.');
    value = value.replace(/,/g, '');
    return /^(\d+\.?\d*|\.\d+)$/.test(value) ? Number(value) : NaN;
}

function getPeople() {
    const count = parseInt($('persons').value, 10);
    return Math.min(MAX_PEOPLE, Math.max(1, count || 1));
}

function update() {
    const parsed = parseBill($('amount').value);
    const invalid = Number.isNaN(parsed);
    $('amount').setAttribute('aria-invalid', invalid);
    $('amount-error').textContent = invalid ? 'Enter the bill as a number, like 48.50.' : '';

    // Work in whole cents: decimal dollars can round half-cents the wrong way.
    const bill = invalid ? 0 : Math.round(parsed * 100);
    const percent = Number(document.querySelector('input[name="service"]:checked').value);
    const people = getPeople();
    const tip = Math.round(bill * percent / 100);
    const total = bill + tip;

    const figure = formatCents(tip / people);
    $('tip-each').textContent = figure;
    $('tip-each').style.setProperty('--chars', Math.max(figure.length, 5));
    $('tip-label').textContent = people > 1 ? 'Tip per person' : 'Tip';

    $('line-bill').textContent = formatCents(bill);
    $('line-tip-label').textContent = `Tip at ${percent}%`;
    $('line-tip').textContent = formatCents(tip);
    $('line-total').textContent = formatCents(total);
    $('line-each').textContent = formatCents(total / people);
    $('split-row').hidden = people === 1;

    $('fewer').disabled = people <= 1;
    $('more').disabled = people >= MAX_PEOPLE;
}

function setPeople(count) {
    $('persons').value = count;
    update();
}

function applyTheme(theme) {
    document.documentElement.dataset.theme = theme;
    $('theme').textContent = theme === 'dark' ? 'Light mode' : 'Dark mode';
    document.querySelector('meta[name="theme-color"]').content = theme === 'dark' ? '#17241e' : '#ffffff';
}

$('form').addEventListener('input', update);
$('form').addEventListener('submit', (event) => event.preventDefault());
$('fewer').addEventListener('click', () => setPeople(Math.max(1, getPeople() - 1)));
$('more').addEventListener('click', () => setPeople(Math.min(MAX_PEOPLE, getPeople() + 1)));
$('persons').addEventListener('blur', () => setPeople(getPeople()));
$('persons').addEventListener('focus', (event) => event.target.select());

$('theme').addEventListener('click', () => {
    const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    applyTheme(next);
    try { localStorage.setItem('theme', next); } catch (e) { /* storage blocked */ }
});

applyTheme(document.documentElement.dataset.theme);
update();
