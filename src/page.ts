import { privacy } from "./lib/policy.ts";
import { openapi } from "./openapi.ts";
import { currencies } from "./lib/currencies.ts";
import { dimensionLabel, supportedLocaleTags, locales } from "./lib/locales.ts";
import { dimensions, regions, registry, units } from "./lib/units.ts";
import { sources } from "./lib/sources.ts";

const escape = (value: unknown): string => String(value).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const shell = (value: string): string => "'" + value.replace(/'/g, "'\"'\"'") + "'";
const option = (value: string, label: string, selected = false) => `<option value="${escape(value)}"${selected ? " selected" : ""} dir="auto">${escape(label)}</option>`;
const unitGroups = registry().groups;
const unitOptions = (dimension?: string, selected = "g") => unitGroups.filter(group => !dimension || group.dimension === dimension).map(group => `<optgroup label="${escape(group.label)}">${group.units.map(unit => option(unit.id, `${unit.symbol} — ${unit.name}${unit.regions.length ? ` [${unit.regions.join("/")}]` : ""}`, unit.id === selected)).join("")}</optgroup>`).join("");
const currencyOptions = option("", "No currency / numbers only", true) + currencies().currencies.map(currency => option(currency.code, `${currency.code} — ${currency.name}`)).join("");
const localeOptions = locales().locales.map(locale => option(locale.tag, `${locale.native_name} · ${locale.tag}`, locale.tag === "en-US")).join("");
const regionOptions = option("", "Use documented defaults", true) + regions().regions.map(region => option(region.code, `${region.name} (${region.code})`)).join("");
const numberingOptions = option("", "Use the locale’s numbering system", true) + Intl.supportedValuesOf("numberingSystem").map(id => option(id, id)).join("");
const row = (id: string, label = "", price = "1", size = "1", unit = "g") => `<fieldset class="offer" data-row><legend>Offer ${id === "__ROW__" ? "" : id}</legend><div class="row-grid">
<div><label for="label-${id}">Label</label><input id="label-${id}" data-field="label" dir="auto" value="${escape(label)}" maxlength="80" placeholder="Optional name"></div>
<div><label for="price-${id === "1" ? "a" : id === "2" ? "b" : id}">Pack price</label><input id="price-${id === "1" ? "a" : id === "2" ? "b" : id}" data-field="price" value="${escape(price)}" dir="auto" inputmode="decimal" required maxlength="32"></div>
<div><label for="count-${id}">Items per pack</label><input id="count-${id}" data-field="count" type="number" min="1" max="1000000" step="1" value="1" required><small>Multipack count</small></div>
<div><label for="size-${id}">Size per item</label><input id="size-${id}" data-field="size" value="${escape(size)}" dir="auto" inputmode="decimal" required maxlength="32"></div>
<div class="unit-field"><label for="unit-${id}">Unit</label><label class="sr-only" for="unit-filter-${id}">Filter units for offer ${id}</label><input id="unit-filter-${id}" class="filter" data-field="unit-filter" type="search" placeholder="Filter units or native names" autocomplete="off"><select id="unit-${id}" data-field="unit">${unitOptions(undefined, unit)}</select></div>
<div><label for="deal-${id}">Deal</label><select id="deal-${id}" data-field="deal"><option value="">No deal</option value="pct">% off</option><option value="off">Amount off</option><option value="bxgy">Buy X, get Y free</option><option value="multi">X for a price</option><option value="nth">Nth item % off</option></select></div>
<div data-param="0" hidden><label for="arg0-${id}">Deal value</label><input id="arg0-${id}" data-field="arg0" dir="auto" inputmode="decimal" maxlength="32"></div>
<div data-param="1" hidden><label for="arg1-${id}">Second deal value</label><input id="arg1-${id}" data-field="arg1" dir="auto" inputmode="decimal" maxlength="32"></div>
<div data-purchase hidden><label for="qty-${id}">Packs taken home</label><input id="qty-${id}" data-field="qty" type="number" min="1" max="1000000" step="1" value="1"><small>Includes free packs</small></div>
</div><button type="button" class="quiet remove-row">Remove offer</button></fieldset>`;

function curl(method: string, request: { path: string; body?: unknown }): string {
  return `curl "$BASE"${shell(request.path)}${method === "POST" ? ` -H 'Content-Type: application/json' --data ${shell(JSON.stringify(request.body))}` : ""}`;
}
const reference = Object.entries(openapi.paths).flatMap(([path, entry]) => Object.entries(entry).filter(([method]) => method !== "options").map(([method, operation]) => {
  if (!("parameters" in operation)) return "";
  const request = openapi["x-example-requests"][`${method.toUpperCase()} ${path}`];
  const parameters = operation.parameters.map(value => {
    const p = value as { in: string; name: string; required: boolean; description: string; schema: unknown };
    return `<tr><th scope="row"><code>${escape(p.name)}</code>${p.in === "header" ? " header" : ""}</th><td>${p.required ? "Required" : "Optional"}</td><td>${escape(p.description)}</td></tr>`;
  }).join("");
  const example = Object.values(operation.responses["200"].content)[0]?.example;
  const body = "description" in operation ? `<p>JSON body schema: <a href="/openapi.json">${escape(path === "/v1/compare" ? "CompareInput" : "PriceInput")}</a>. ${escape(operation.description)}</p>` : "";
  return `<article class="endpoint" aria-label="${method.toUpperCase()} ${path}"><h3><span class="method">${method.toUpperCase()}</span> <code>${path}</code></h3><p>${escape(operation.summary)}</p>${parameters ? `<div class="table-scroll"><table><thead><tr><th>Parameter</th><th>Use</th><th>Description</th></tr></thead><tbody>${parameters}</tbody></table></div>` : ""}${body}${request ? `<h4>Example request</h4><pre tabindex="0" dir="ltr"><code>${escape(curl(method.toUpperCase(), request))}</code></pre>` : ""}${example !== undefined ? `<details><summary>Example response</summary><pre tabindex="0" dir="ltr"><code>${escape(typeof example === "string" ? example : JSON.stringify(example, null, 2))}</code></pre></details>` : `<p><a href="${escape(path)}">Open the ${path === "/" ? "HTML documentation" : "live reference document"}</a>.</p>`}<p class="note">${"429" in operation.responses ? "Rate limited. " : ""}OPTIONS preflight is supported.</p></article>`;
})).join("");
const examples = openapi["x-examples"].map(example => `<article><h3>${escape(example.title)}</h3><pre tabindex="0" dir="ltr"><code>${escape(curl("GET", example))}</code></pre><details><summary>Response</summary><pre tabindex="0" dir="ltr"><code>${escape(JSON.stringify(example.response, null, 2))}</code></pre></details></article>`).join("");
const sourceLinks = Object.values(sources).map(source => `<li><a href="${escape(source.url)}">${escape(source.name)}</a></li>`).join("");
const labels = Object.fromEntries([...new Set([...supportedLocaleTags.map(tag => new Intl.Locale(tag).language), "zh-Hant"])].map(language => [language, Object.fromEntries(dimensions.map(dimension => [dimension, dimensionLabel(dimension, language)]))]));
const config = JSON.stringify({ units: registry().units, localeTags: supportedLocaleTags, labels, regions: regions().regions.map(region => region.code) }).replace(/</g, "\\u003c");

const client = String.raw`
const config = JSON.parse(document.getElementById('tool-data').textContent);
const form = document.getElementById('demo-form');
const rows = document.getElementById('offers');
const answer = document.getElementById('answer');
const warningList = document.getElementById('warnings');
const currency = document.getElementById('currency');
const serverCurrencies = new Set(Array.from(currency.options, option => option.value));
const locale = document.getElementById('locale');
const region = document.getElementById('region');
const per = document.getElementById('per');
const need = document.getElementById('need');
const needUnit = document.getElementById('need-unit');
const mode = document.getElementById('mode');
const byId = new Map(config.units.map(unit => [unit.id, unit]));
const searchableUnits = new Map(config.units.map(unit => [unit.id,[unit.id,unit.name,unit.symbol,...unit.aliases].join(' ').normalize('NFKC').toLowerCase().replace(/\s+/g,'')]));
const numberingChoices = Array.from(document.getElementById('numbering-system').options).filter(option => option.value).map(option => ({value:option.value,label:option.textContent}));
let serial = 10;
let currencyChoices = [];
let localeChoices = [];
const field = (row, name) => row.querySelector('[data-field="' + name + '"]');
const allRows = () => Array.from(rows.querySelectorAll('[data-row]'));
function localizedOption(label, value) {
  const item = new Option(label, value);
  item.dir = 'auto';
  return item;
}
function setOptions(select, choices, selected, blank) {
  select.replaceChildren();
  if (blank) select.add(new Option(blank, ''));
  choices.forEach(choice => select.add(localizedOption(choice.label, choice.value)));
  if (Array.from(select.options).some(option => option.value === selected)) select.value = selected;
}
function makeLocaleChoices() {
  localeChoices = Intl.NumberFormat.supportedLocalesOf(config.localeTags).map(tag => {
    const parsed = new Intl.Locale(tag);
    const name = new Intl.DisplayNames([tag], {type:'language'}).of(parsed.baseName);
    return {value:tag, label:name + (parsed.numberingSystem ? ' (' + parsed.numberingSystem + ')' : '') + ' · ' + tag};
  });
}
function makeCurrencyChoices() {
  const names = new Intl.DisplayNames([locale.value || 'en'], {type:'currency'});
  currencyChoices = Intl.supportedValuesOf('currency').filter(code => serverCurrencies.has(code)).map(code => ({value:code,label:code + ' — ' + names.of(code)}));
  const old = currency.value;
  setOptions(currency,currencyChoices,old,'No currency / numbers only');
  const regionNames = new Intl.DisplayNames([locale.value || 'en'], {type:'region'});
  setOptions(region,config.regions.map(code => ({value:code,label:regionNames.of(code) + ' (' + code + ')'})),region.value,'Use documented defaults');
}
function unitOptions(select, dimension, selected, blank, query = '') {
  select.replaceChildren();
  if (blank) select.add(new Option('Conventional unit', ''));
  const parsed = new Intl.Locale(locale.value || 'en');
  const language = parsed.language === 'zh' && (parsed.script === 'Hant' || ['TW','HK','MO'].includes(parsed.region)) ? 'zh-Hant' : parsed.language;
  const names = config.labels[language] || config.labels.en;
  const search = query.normalize('NFKC').toLowerCase().replace(/\s+/g,'');
  Object.keys(config.labels.en).forEach(dim => {
    if (dimension && dim !== dimension) return;
    const group = document.createElement('optgroup'); group.label = names[dim];
    const preference = unit => region.value && unit.regions.includes(region.value) ? 0 : unit.regions.length ? 2 : 1;
    config.units.filter(unit => unit.dimension === dim && (!search || unit.id === selected || searchableUnits.get(unit.id).includes(search))).sort((a,b) => preference(a)-preference(b)).forEach(unit => group.append(localizedOption(unit.symbol + ' — ' + unit.name + (unit.regions.length ? ' [' + unit.regions.join('/') + ']' : ''),unit.id)));
    if (group.children.length) select.append(group);
  });
  if (Array.from(select.options).some(option => option.value === selected)) select.value = selected;
}
function refreshRowUnits(row) {unitOptions(field(row,'unit'),null,field(row,'unit').value,false,field(row,'unit-filter').value);}
function syncDeal(row) {
  const kind = field(row,'deal').value;
  const labels = {pct:['Discount %'],off:['Amount off'],bxgy:['Buy packs','Free packs'],multi:['Packs in deal','Group price'],nth:['Item number','Discount %']};
  const names = labels[kind] || [];
  row.querySelectorAll('[data-param]').forEach((container,index) => {
    container.hidden = !names[index] || mode.value === 'shrink';
    container.querySelector('label').textContent = names[index] || 'Deal value';
    container.querySelector('input').required = !container.hidden;
  });
  row.querySelector('[data-purchase]').hidden = !kind || mode.value === 'shrink';
}
function sync() {
  const list = allRows();
  list.forEach((row,index) => {
    row.querySelector('legend').textContent = mode.value === 'shrink' ? (index === 0 ? 'Previous pack' : 'Current pack') : 'Offer ' + (index + 1);
    row.querySelector('.remove-row').disabled = list.length <= 2 || mode.value === 'shrink';
    row.querySelector('.remove-row').setAttribute('aria-label','Remove offer ' + (index+1));
    syncDeal(row);
  });
  document.getElementById('add-row').disabled = list.length >= 10 || mode.value === 'shrink';
  const dims = new Set(list.map(row => byId.get(field(row,'unit').value).dimension));
  const mixed = dims.size === 2 && dims.has('mass') && dims.has('volume') && mode.value === 'compare';
  document.getElementById('density-wrap').hidden = !mixed;
  document.getElementById('density').required = mixed;
  const dimension = mixed ? 'mass' : byId.get(field(list[0],'unit').value).dimension;
  unitOptions(per,dimension,per.value,true);
  unitOptions(needUnit,dimension,needUnit.value,false);
  document.getElementById('need-wrap').hidden = mode.value === 'shrink';
  document.getElementById('need-unit-wrap').hidden = mode.value === 'shrink';
  document.getElementById('per-wrap').hidden = mode.value === 'shrink';
}
function newRow(state) {
  const holder = document.createElement('div');
  holder.innerHTML = document.getElementById('row-template').innerHTML.replaceAll('__ROW__',String(serial++));
  const row = holder.firstElementChild;
  if (state) for (const name of ['label','price','count','size','unit','deal','arg0','arg1','qty']) {
    const element = field(row,name);
    if (state[name] !== undefined && (element.tagName !== 'SELECT' || Array.from(element.options).some(option => option.value === String(state[name])))) element.value = String(state[name]);
  }
  rows.append(row); refreshRowUnits(row); return row;
}
function state() {
  return {mode:mode.value, need:need.value, needUnit:needUnit.value, currency:currency.value, locale:locale.value, region:region.value, per:per.value, numbering_system:document.getElementById('numbering-system').value, tax:document.getElementById('tax').value, include_tax:document.getElementById('include-tax').value, density:document.getElementById('density').value, offers:allRows().map(row => Object.fromEntries(['label','price','count','size','unit','deal','arg0','arg1','qty'].map(name => [name,field(row,name).value])))};
}
const shareStatus = document.getElementById('share-status');
document.getElementById('share').addEventListener('click', async () => {
  const bad = form.querySelector('input:invalid,select:invalid');
  if (bad) {showError(bad.validationMessage, bad);return;}
  const url = new URL(location.pathname, location.origin);
  url.hash = new URLSearchParams({state: JSON.stringify(state())}).toString();
  if (url.href.length > 8192) {
    shareStatus.textContent = 'Link too long. Shorten the labels or remove offers.';
    return;
  }
  if (!confirm('Anyone with the link can read all labels, prices and settings. It may remain in clipboard and browser history. Copy it anyway?')) return;
  try {
    await navigator.clipboard.writeText(url.href);
    shareStatus.textContent = 'Link copied. Review your inputs before sharing.';
  } catch { shareStatus.textContent = 'Could not copy the link. Check your clipboard permissions.'; }
});
function applyState(saved) {
  if (!saved || !Array.isArray(saved.offers) || saved.offers.length < 2 || saved.offers.length > 10) return false;
  if ((saved.currency && !currencyChoices.some(choice => choice.value === saved.currency)) ||
      (saved.locale && !localeChoices.some(choice => choice.value === saved.locale))) {
    throw new Error('Unsupported currency or locale.');
  }
  const fields = ['label','price','count','size','unit','deal','arg0','arg1','qty'];
  if (saved.offers.some(offer => !offer || typeof offer !== 'object' || Array.isArray(offer) || fields.some(name => offer[name] !== undefined && typeof offer[name] !== 'string'))) return false;
  ['mode','currency','locale','region','per'].forEach(id => {
    const element = document.getElementById(id);
    if (typeof saved[id] === 'string' && Array.from(element.options).some(option => option.value === saved[id])) element.value = saved[id];
  });
  for (const [key,id] of [['numbering_system','numbering-system'],['include_tax','include-tax']]) {
    const select = document.getElementById(id);
    if (Array.from(select.options).some(option => option.value === saved[key])) select.value = saved[key];
  }
  for (const id of ['tax','density']) if (typeof saved[id] === 'string') document.getElementById(id).value = saved[id];
  rows.replaceChildren(); saved.offers.forEach(offer => newRow(offer));
  makeCurrencyChoices(); sync();
  need.value = typeof saved.need === 'string' ? saved.need : '';
  if (saved.needUnit && Array.from(needUnit.options).some(option => option.value === saved.needUnit)) needUnit.value = saved.needUnit;
  if (saved.per && Array.from(per.options).some(option => option.value === saved.per)) per.value = saved.per;
  return true;
}
function quote(value) { return "'" + value.replace(/'/g,"'\"'\"'") + "'"; }
function request() {
  const shared = {locale:locale.value};
  if (currency.value) shared.currency = currency.value;
  if (region.value) shared.region = region.value;
  if (document.getElementById('numbering-system').value) shared.numbering_system = document.getElementById('numbering-system').value;
  if (document.getElementById('tax').value) shared.tax = document.getElementById('tax').value;
  shared.include_tax = document.getElementById('include-tax').value === 'true';
  if (mode.value === 'shrink') {
    const list = allRows();
    const size = row => field(row,'count').value + 'x' + field(row,'size').value + field(row,'unit').value;
    const params = new URLSearchParams({...shared, old_price:field(list[0],'price').value,old_size:size(list[0]),new_price:field(list[1],'price').value,new_size:size(list[1])});
    return {path:'/v1/shrink?' + params, method:'GET'};
  }
  const offers = allRows().map(row => {
    const offer = {price:field(row,'price').value,quantity:field(row,'size').value,unit:field(row,'unit').value,count:field(row,'count').value};
    if (field(row,'label').value.trim()) offer.label = field(row,'label').value.trim();
    const kind = field(row,'deal').value;
    if (kind) {offer.deal = kind + ':' + field(row,'arg0').value + (['bxgy','multi','nth'].includes(kind) ? ',' + field(row,'arg1').value : ''); offer.qty = field(row,'qty').value;}
    return offer;
  });
  if (need.value.trim()) shared.need = need.value.trim() + needUnit.value;
  if (per.value) shared.per = per.value;
  if (!document.getElementById('density-wrap').hidden && document.getElementById('density').value) shared.density = document.getElementById('density').value;
  return {path:'/v1/compare',method:'POST',body:{...shared,offers}};
}
function isolated(text) {
  const node = document.createElement('bdi');
  node.dir = 'auto';
  node.textContent = String(text);
  return node;
}
function cell(row,text,header) {
  const td = document.createElement(header ? 'th' : 'td');
  td.append(isolated(text));
  if (header) td.scope = 'row';
  td.dataset.heading = document.getElementById('result-head').querySelectorAll('th')[row.children.length].textContent;
  row.append(td);
}
const errorBox = document.getElementById('form-error');
function clearError() {
  form.querySelectorAll('[aria-invalid]').forEach(control => {
    control.removeAttribute('aria-invalid');
    control.removeAttribute('aria-describedby');
  });
  errorBox.textContent = '';
}
function showError(message, control) {
  clearError();
  answer.textContent = '';
  const label = control?.labels?.[0]?.textContent;
  errorBox.textContent = (label ? label + ' — ' : '') + message;
  if (control) {
    control.setAttribute('aria-invalid','true');
    control.setAttribute('aria-describedby','form-error');
  }
  (control || errorBox).focus();
}
function invalidControl(pointer) {
  const parts = (pointer || '').split('/');
  if (pointer === '/offers') return field(allRows()[0], 'unit');
  if (parts[1] === 'offers' && parts[2]) {
    const row = allRows()[Number(parts[2])];
    const name = parts[3];
    return row && field(row, name === 'quantity' ? 'size' : name === 'deal' ? 'arg0' : name);
  }
  const key = parts.at(-1);
  if (/^(old|new)_(price|size)$/.test(key)) return field(allRows()[key.startsWith('old') ? 0 : 1], key.split('_')[1]);
  return document.getElementById(key.replaceAll('_','-'));
}
function render(data) {
  const result = document.getElementById('results');
  const tag = new Intl.Locale(locale.value);
  const direction = (tag.getTextInfo?.() || tag.textInfo)?.direction;
  const rtl = direction ? direction === 'rtl' : ['ar','he','fa','ur','ps','sd','ug','yi'].includes(tag.language);
  result.dir = rtl ? 'rtl' : 'ltr';
  warningList.replaceChildren();
  (data.warnings || []).forEach(warning => {const li = document.createElement('li'); li.append(isolated(warning)); warningList.append(li);});
  const table = document.getElementById('result-table');
  const body = table.querySelector('tbody'); body.replaceChildren();
  if (data.error) {showError(data.error.message, invalidControl(data.error.pointer)); table.hidden = true;return;}
  const numbers = {numberingSystem:document.getElementById('numbering-system').value || undefined};
  const pct = new Intl.NumberFormat(locale.value,{maximumFractionDigits:2,...numbers});
  const quantity = new Intl.NumberFormat(locale.value,{maximumSignificantDigits:10,...numbers});
  const plan = data.cheapest_plan;
  answer.replaceChildren();
  if (plan) {
    answer.append('Lowest cost to cover ', isolated(quantity.format(data.need.quantity) + ' ' + data.need.unit), ' is ', isolated(plan.formatted_total_cost), '. ');
    plan.purchases.forEach((line,index) => {
      if (index) answer.append(' + ');
      answer.append(isolated(quantity.format(line.packs)), ' × ', isolated(line.label));
    });
    answer.append('. Left over ', isolated(quantity.format(plan.leftover) + ' ' + plan.leftover_unit), '.');
  } else if (data.savings?.compared_with) {
    data.cheapest.forEach((label, index) => {
      if (index) answer.append(' and ');
      answer.append(isolated(label));
    });
    const prefix = data.cheapest.join(' and ');
    const other = data.savings.compared_with;
    answer.append(isolated(data.verdict.slice(prefix.length, -other.length - 1)), isolated(other), '.');
  } else {
    answer.append(isolated(data.verdict));
  }
  table.hidden = false;
  const head = document.createElement('tr');
  const headings = data.offers ? ['Rank', 'Offer', 'Price per ' + data.per, '% above cheapest', 'Effective pack price'] : ['Pack','Unit price','Unit'];
  if (plan) headings.push('Packs needed','Cost alone','Left over');
  headings.forEach(text => {
    const th = document.createElement('th'); th.scope = 'col'; th.textContent = text; head.append(th);
  });
  document.getElementById('result-head').replaceChildren(head);
  if (data.offers) {
    [...data.offers].sort((a,b) => a.rank-b.rank).forEach(offer => {
      const tr = document.createElement('tr'); if(offer.cheapest) tr.className = 'winner';
      cell(tr,pct.format(offer.rank));cell(tr,offer.label,true);cell(tr,offer.formatted_unit_price);
      cell(tr,offer.percent_above_cheapest === null ? '—' : pct.format(offer.percent_above_cheapest) + '%');
      cell(tr,offer.formatted_effective_price);
      if (plan) {
        cell(tr,quantity.format(offer.packs_needed));
        cell(tr,offer.formatted_total_cost);
        cell(tr,quantity.format(offer.leftover) + ' ' + offer.leftover_unit);
      }
      body.append(tr);
    });
  } else {
    for (const [name,key] of [['Previous','formatted_old_unit_price'],['Current','formatted_new_unit_price']]) {const tr=document.createElement('tr');cell(tr,name,true);cell(tr,data[key]);cell(tr,data.per);body.append(tr);}
  }
}
let revision = 0;
function resetResult() {
  revision++;
  document.getElementById('result-table').hidden = true;
  warningList.replaceChildren();
  answer.textContent = '';
  clearError();
}
async function submit() {
  resetResult();
  const current = revision;
  const bad = form.querySelector('input:invalid,select:invalid');
  if (bad) { showError(bad.validationMessage, bad); return; }
  const button = document.getElementById('submit'); button.disabled = true;
  answer.textContent = 'Calculating…';
  const spec = request(); const url = location.origin + spec.path;
  document.getElementById('curl').textContent = 'curl ' + quote(url) + (spec.method === 'POST' ? " -H 'Content-Type: application/json' --data " + quote(JSON.stringify(spec.body)) : '');
  try {
    const response = await fetch(location.origin + spec.path,{method:spec.method,...(spec.body ? {headers:{'Content-Type':'application/json'},body:JSON.stringify(spec.body)} : {})});
    const data = await response.json(); if (current !== revision) return; document.getElementById('raw').textContent = JSON.stringify(data,null,2); render(data);
  } catch {if (current !== revision) return; showError('Could not reach the API. Please try again.');document.getElementById('raw').textContent = 'No response received.';}
  finally {button.disabled = false;}
}
form.addEventListener('submit',event => {event.preventDefault();submit();});
rows.addEventListener('click',event => {const button = event.target.closest('.remove-row');if(button && allRows().length>2){const row = button.closest('[data-row]'); const index = allRows().indexOf(row); row.remove();sync();resetResult();field(allRows()[Math.min(index,allRows().length-1)],'label').focus();}});
rows.addEventListener('input',event => {if(event.target.dataset.field === 'unit-filter') refreshRowUnits(event.target.closest('[data-row]'));});
document.getElementById('add-row').addEventListener('click',() => {if(allRows().length<10){const row=newRow();sync();resetResult();field(row,'label').focus();}});
form.addEventListener('input', () => { shareStatus.textContent = '';resetResult(); });
form.addEventListener('keydown',event => {if(event.key === 'Enter' && event.target.classList.contains('filter')){event.preventDefault();event.target.nextElementSibling.focus();}});
form.addEventListener('change',event => {
  if(event.target === locale) makeCurrencyChoices();
  if(event.target === locale || event.target === region) allRows().forEach(refreshRowUnits);
  if(event.target === mode && mode.value === 'shrink') allRows().slice(2).forEach(row=>row.remove());
  sync();
});
for(const [filter,select,choices,blank] of [['currency-filter',currency,() => currencyChoices,'No currency / numbers only'],['locale-filter',locale,() => localeChoices,null],['numbering-filter',document.getElementById('numbering-system'),() => numberingChoices,'Use the locale’s numbering system']]) {
  document.getElementById(filter).addEventListener('input',event => {
    const selected = select.value;const query = event.target.value.toLocaleLowerCase();
    const filtered = choices().filter(choice => choice.label.toLocaleLowerCase().includes(query));
    const current = choices().find(choice => choice.value === selected);
    if(current && !filtered.some(choice=>choice.value===selected)) filtered.unshift(current);
    setOptions(select,filtered,selected,blank);
  });
}
const presets = {
  mix:{currency:'EUR',need:'2',needUnit:'kg',offers:[{label:'Small',price:'3',size:'750',unit:'g'},{label:'Large',price:'4.5',size:'1.25',unit:'kg'}]},
  cola:{currency:'USD',offers:[{label:'Six cans',price:'5.49',count:'6',size:'330',unit:'ml'},{label:'Bottle',price:'2.5',size:'1.5',unit:'l'}]},
  rice:{currency:'CNY',region:'CN',offers:[{label:'5 kg bag',price:'40',size:'5',unit:'kg'},{label:'Two jin',price:'9',size:'2',unit:'jin_cn'}]},
  data:{currency:'INR',offers:[{label:'10 GB',price:'199',size:'10',unit:'GB'},{label:'25 GB',price:'399',size:'25',unit:'GB'}]},
  subscription:{currency:'EUR',per:'month',offers:[{label:'Monthly',price:'12',size:'1',unit:'month'},{label:'Yearly',price:'120',size:'1',unit:'year'}]},
  eggs:{currency:'THB',region:'TH',offers:[{label:'12 eggs',price:'60',size:'12',unit:'item'},{label:'Tray of 30',price:'135',size:'1',unit:'egg_tray'}]},
  shrink:{mode:'shrink',currency:'GBP',offers:[{label:'Previous',price:'3',size:'500',unit:'g'},{label:'Current',price:'3',size:'450',unit:'g'}]},
};
document.querySelectorAll('[data-preset]').forEach(button => button.addEventListener('click',() => {
  applyState({mode:'compare',locale:locale.value,region:'',per:'',numbering_system:document.getElementById('numbering-system').value,tax:'',include_tax:'true',density:'',...presets[button.dataset.preset]});submit();
}));
document.querySelectorAll('[data-copy]').forEach(button => button.addEventListener('click',async () => {
  try {await navigator.clipboard.writeText(document.getElementById(button.dataset.copy).textContent);document.getElementById('copy-status').textContent = 'Copied.';}
  catch {document.getElementById('copy-status').textContent = 'Copy is unavailable. Select and copy the text below.';}
}));
try {
  makeLocaleChoices();
  const language = Intl.getCanonicalLocales(navigator.language || 'en-US')[0];
  const preferred = localeChoices.find(choice=>choice.value===language) || localeChoices.find(choice=>new Intl.Locale(choice.value).language===new Intl.Locale(language).language) || localeChoices[0];
  setOptions(locale,localeChoices,preferred.value);
  makeCurrencyChoices();
  allRows().forEach(refreshRowUnits);
  const guesses = {US:'USD',GB:'GBP',IE:'EUR',FR:'EUR',DE:'EUR',ES:'EUR',IT:'EUR',NL:'EUR',PT:'EUR',AT:'EUR',BE:'EUR',FI:'EUR',GR:'EUR',CA:'CAD',AU:'AUD',NZ:'NZD',CH:'CHF',CN:'CNY',TW:'TWD',HK:'HKD',MO:'MOP',JP:'JPY',KR:'KRW',TH:'THB',IN:'INR',ID:'IDR',MY:'MYR',SG:'SGD',BR:'BRL',MX:'MXN',ZA:'ZAR',KE:'KES',NO:'NOK',SE:'SEK',DK:'DKK'};
  const guess = guesses[new Intl.Locale(language).region];
  if(guess && currencyChoices.some(choice=>choice.value===guess)) currency.value = guess;
  const url = new URL(location.href);
  const saved = new URLSearchParams(url.hash.slice(1)).get('state') ?? url.searchParams.get('state');
  if (saved !== null) history.replaceState(null, '', location.pathname);
  if (saved && saved.length <= 16384 && applyState(JSON.parse(saved))) {
    answer.textContent = 'Shared inputs loaded. Review them and select Calculate to send them to the API.';
  } else sync();
} catch {answer.textContent = 'The saved comparison could not be restored. Choose your options and compare again.';sync();}
`;

export const page = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>UnitPrice — compare the real price, worldwide</title><meta name="description" content="Compare pack sizes, regional units, mobile data, energy and subscriptions. Free, exact unit pricing with no key."><meta property="og:title" content="UnitPrice — worldwide unit prices"><meta property="og:description" content="Find the cheaper pack, plan or subscription using comparable units."><meta name="theme-color" content="#0f7b5f"><link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='14' fill='%230f7b5f'/%3E%3Ctext x='32' y='45' text-anchor='middle' font-family='sans-serif' font-size='42' font-weight='700' fill='white'%3EU%3C/text%3E%3C/svg%3E">
<style>
:root{color-scheme:light dark;--accent:#0b684f;--accent-text:#fff;--bg:#f6f8f7;--card:#fff;--text:#172b25;--muted:#50635c;--line:#cbd7d1;--soft:#e8f4ee;--code:#eff3f1;--focus:#0f7b5f}*{box-sizing:border-box}[hidden]{display:none!important}body{margin:0;font:16px/1.55 system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;background:var(--bg);color:var(--text)}header,main,footer{max-width:1100px;margin:auto;padding:24px}header{padding-top:48px}h1{font-size:clamp(40px,7vw,64px);line-height:1.1;letter-spacing:-.04em;margin:8px 0 16px}h2{font-size:28px;line-height:1.25;margin:0 0 16px}h3{font-size:20px;line-height:1.4}h4{margin-bottom:8px}p{max-width:85ch}a{color:var(--accent)}nav{display:flex;flex-wrap:wrap;gap:8px 24px;margin:24px 0 0}.version,.note,small{color:var(--muted)}.version{font-size:14px}.card,article{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:24px;margin-bottom:24px}section{margin:0 0 48px}.settings{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px}.offer{border:1px solid var(--line);border-radius:8px;margin:24px 0;padding:16px}legend{font-weight:700;padding:0 8px}.row-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:16px}.unit-field{grid-column:span 2}label{display:block;font-size:14px;font-weight:650;margin-bottom:8px}input,select,button{font:inherit;border-radius:8px}input,select{border:1px solid var(--line);background:var(--card);color:var(--text);padding:8px 16px;width:100%;min-width:0;min-height:48px}input.filter{min-height:36px;padding:8px 16px;font-size:14px;margin-bottom:8px}small{display:block;font-size:12px;margin-top:4px}button{border:1px solid transparent;background:var(--accent);color:var(--accent-text);font-weight:650;padding:8px 16px;cursor:pointer;min-height:48px}button.quiet{background:var(--card);color:var(--accent);border-color:var(--line)}button:disabled{opacity:.5;cursor:default}button.remove-row{margin-top:16px}a:focus-visible,input:focus-visible,select:focus-visible,button:focus-visible,summary:focus-visible{outline:3px solid var(--focus);outline-offset:3px}.actions,.presets{display:flex;flex-wrap:wrap;gap:8px;margin-top:16px}.presets button{font-size:14px}.result{border-top:1px solid var(--line);margin-top:24px;padding-top:24px}#answer{font-size:clamp(24px,4vw,32px);font-weight:700;line-height:1.3;margin:0 0 16px}.table-scroll{overflow:auto}table{border-collapse:collapse;width:100%;font-size:14px}th,td{text-align:left;vertical-align:top;padding:8px 16px;border-bottom:1px solid var(--line)}th{font-weight:650}.winner{background:var(--soft)}.winner th{color:var(--accent)}pre{background:var(--code);padding:16px;border-radius:8px;white-space:pre-wrap;overflow-wrap:anywhere;font-size:13px;max-height:640px;overflow:auto}code{font-family:ui-monospace,SFMono-Regular,Consolas,monospace}details{margin-top:16px}summary{cursor:pointer;font-weight:650;padding:8px 0}.method{font-size:12px;letter-spacing:.05em;padding:4px 8px;background:var(--soft);color:var(--accent);border-radius:4px}.endpoint{scroll-margin-top:16px}.endpoint table{min-width:520px}.endpoint h3 code{overflow-wrap:anywhere}#sources ul{padding-left:24px}footer{border-top:1px solid var(--line);padding-bottom:48px}footer nav{font-size:14px}.copy-row{display:flex;justify-content:space-between;align-items:center;gap:16px}.copy-row button{font-size:14px}.sr-only{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0}@media(prefers-color-scheme:dark){:root{--bg:#111b17;--card:#192720;--text:#eaf2ed;--muted:#b5c7bd;--line:#455b4f;--soft:#203d30;--code:#101d16;--accent:#70d5ac;--accent-text:#10281e;--focus:#70d5ac}}@media(max-width:760px){.settings{grid-template-columns:repeat(2,minmax(0,1fr))}.row-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.unit-field{grid-column:span 2}header,main,footer{padding:16px}.card,article{padding:16px}header{padding-top:32px}}@media(max-width:400px){.settings{grid-template-columns:1fr}.row-grid{gap:16px 8px}th,td{padding:8px}nav{gap:8px 16px}}
.skip{position:absolute;inset-block-start:8px;inset-inline-start:8px;padding:12px;background:var(--card);transform:translateY(-160%)}
.skip:focus{transform:none}
a,summary{min-height:24px;min-width:24px}
a{display:inline-block}
body,button,legend{overflow-wrap:anywhere}
fieldset,.row-grid>div,.settings>div,.copy-row>*{min-inline-size:0}
button,select,input,pre{max-inline-size:100%}
button,select,input{border-color:var(--muted)}
button.quiet{border-color:var(--muted)}
input::placeholder{color:var(--muted);opacity:1}
th,td{text-align:start}
pre,code{direction:ltr;unicode-bidi:isolate}
pre:focus-visible,[tabindex]:focus-visible{outline:3px solid var(--focus);outline-offset:3px}
#form-error:not(:empty){font-weight:650;padding:12px;border-inline-start:4px solid var(--text);background:var(--soft)}
[aria-invalid=true]{outline:2px dashed var(--text);outline-offset:1px}
@media(max-width:960px){
  #result-table,#result-table tbody,#result-table tr{display:block}
  #result-table thead,.endpoint thead{position:absolute;clip-path:inset(50%);width:1px;height:1px;overflow:hidden}
  #result-table tr{margin-block-end:16px;border:1px solid var(--line);border-radius:8px;padding:8px}
  #result-table td,#result-table th[scope=row]{display:flex;gap:8px;flex-wrap:wrap;justify-content:space-between;padding:8px}
  #result-table [data-heading]::before{content:attr(data-heading);font-weight:650}
}
@media(max-width:600px){
  .endpoint table,.endpoint tbody,.endpoint tr,.endpoint td,.endpoint th[scope=row]{display:block;min-width:0}
  .endpoint tr{margin-block-end:16px}
  .endpoint th[scope=row]{background:var(--soft)}
  .copy-row{flex-wrap:wrap}
  .row-grid,.settings{grid-template-columns:minmax(0,1fr)}
  .unit-field{grid-column:auto}
  .table-scroll table{table-layout:fixed}
  .offer{padding:12px}
  .actions button,.presets button{width:100%}
}
@media(prefers-reduced-motion:reduce){*{scroll-behavior:auto!important;transition:none!important;animation:none!important}}
@media(forced-colors:active){:focus-visible{outline:3px solid Highlight}.winner{border:2px solid CanvasText}}
</style></head><body><a class="skip" href="#main">Skip to main content</a><header><p class="version">Free public shopping API · Version 1.4.0</p><h1>UnitPrice</h1><p>Enter the price and size of two or more packs and find out which one is really cheaper.</p><nav aria-label="Main"><a href="#demo">Try it</a><a href="#endpoints">Endpoints</a><a href="#examples">Examples</a><a href="#limits">Limits</a><a href="#errors">Errors</a><a href="#privacy">Privacy</a><a href="#sources">Sources</a><a href="https://github.com/nuttakulsv/unitprice">GitHub</a></nav></header>
<main id="main" tabindex="-1"><section id="demo" class="card"><h2>Find the better offer</h2><p class="note">Compare packs, regional measures, data plans, energy and subscriptions in the same currency. Form entries stay out of the page URL. Use Copy share link only for information you want to share.</p>
<form id="demo-form" novalidate><div id="form-error" role="alert" aria-live="assertive" tabindex="-1"></div><div class="settings">
<div><label for="mode">Tool</label><select id="mode"><option value="compare">Compare offers</option><option value="shrink">Check shrinkflation</option></select></div>
<div><label for="locale">Number locale</label><label class="sr-only" for="locale-filter">Filter number locales</label><input class="filter" id="locale-filter" type="search" placeholder="Filter locales" autocomplete="off"><select id="locale">${localeOptions}</select></div>
<div><label for="currency">Currency</label><label class="sr-only" for="currency-filter">Filter currencies</label><input class="filter" id="currency-filter" type="search" placeholder="Filter currencies" autocomplete="off"><select id="currency">${currencyOptions}</select></div>
<div><label for="region">Region for unit names</label><select id="region">${regionOptions}</select><small>Regional choices appear first; explicit unit choices stay fixed.</small></div>
<div><label for="numbering-system">Numbering system</label><label class="sr-only" for="numbering-filter">Filter numbering systems</label><input class="filter" id="numbering-filter" type="search" placeholder="Filter numbering systems" autocomplete="off"><select id="numbering-system">${numberingOptions}</select></div>
<div id="per-wrap"><label for="per">Compare per</label><select id="per">${option("", "Conventional unit", true)}${unitOptions("mass", "")}</select></div>
<div><label for="tax">Tax % (optional)</label><input id="tax" dir="auto" inputmode="decimal" placeholder="For example, 7" maxlength="16"><small>Prices entered before tax</small></div>
<div><label for="include-tax">Tax treatment</label><select id="include-tax"><option value="true">Include tax</option><option value="false">Compare before tax</option></select></div>
<div id="need-wrap"><label for="need">How much do you need?</label><input id="need" maxlength="32" inputmode="decimal" dir="auto" placeholder="Optional"><small>Find the lowest total cost with whole packs.</small></div>
<div id="need-unit-wrap"><label for="need-unit">Unit needed</label><select id="need-unit">${unitOptions("mass","kg")}</select></div>
<div id="density-wrap" hidden><label for="density">Density (g/ml)</label><input id="density" dir="auto" inputmode="decimal" maxlength="32"><small>Required only to mix mass and volume</small></div></div>
<div id="offers">${row("1", "A", "3", "750", "g")}${row("2", "B", "3.80", "1", "kg")}</div><div class="actions"><button type="button" id="add-row" class="quiet">Add offer</button><button id="submit" type="submit">Calculate</button><button id="share" type="button" class="quiet" aria-describedby="share-note">Copy share link</button></div><p id="share-note" class="note">Share links include labels, prices and settings. Anyone with the link can read them. Shrinkflation calculations send prices in a GET request URL.</p><p role="status" id="share-status"></p><p class="note">Enter prices and sizes using the selected locale’s separators. “Items per pack” is the multipack count. Deal quantities are full packs taken home, including free packs. The tool supports 2–10 offers; the API supports up to 20.</p><noscript><p>The comparison form needs JavaScript. All endpoint documentation, examples, limits and sources below are available without it.</p></noscript></form>
<div class="presets" aria-label="Preset examples"><button class="quiet" type="button" data-preset="mix">Mix packs for 2 kg</button><button class="quiet" type="button" data-preset="cola">Cola 6 × 330 ml vs 1.5 L</button><button class="quiet" type="button" data-preset="rice">Rice 5 kg vs 2 × 斤 (CN)</button><button class="quiet" type="button" data-preset="data">Mobile data 10 GB vs 25 GB</button><button class="quiet" type="button" data-preset="subscription">Monthly vs yearly subscription</button><button class="quiet" type="button" data-preset="eggs">Eggs 12 vs tray of 30</button><button class="quiet" type="button" data-preset="shrink">Shrinkflation 500 g → 450 g</button></div>
<div class="result" id="results" dir="ltr"><p id="answer" aria-live="polite" aria-atomic="true" dir="auto"><bdi dir="auto">Choose your offers and calculate.</bdi></p><ul id="warnings" aria-live="polite"></ul><div class="table-scroll"><table id="result-table" hidden><caption class="sr-only">Ranked comparison results</caption><thead id="result-head"></thead><tbody></tbody></table></div></div>
<details><summary>Request &amp; response</summary><div class="copy-row"><h3>Exact request</h3><button type="button" class="quiet" data-copy="curl">Copy curl</button></div><pre tabindex="0" dir="ltr" id="curl">No request sent yet.</pre><div class="copy-row"><h3>Raw JSON response</h3><button type="button" class="quiet" data-copy="raw">Copy JSON</button></div><pre tabindex="0" dir="ltr" id="raw">No response received yet.</pre><p id="copy-status" role="status"></p></details>
<template id="row-template">${row("__ROW__")}</template></section>
<section id="inputs"><h2>Reading a label</h2><p>Try 1.234,56, 1 234,56, 1’234.56 or 1,00,000.50. Arabic-Indic, Persian, Devanagari, Bengali, Thai and full-width digits work too. Without locale, 1,234 means 1234 and 1.234 means a decimal, with a warning showing both readings. The locale resolves ambiguous separators. Unsupported locales fall back by truncation and then to English. Check locale_requested and locale.</p><p>Pack text supports 500g × 6, 12-pack 330ml, 2 packs of 12 × 330 ml and 2 paquetes de 12 × 330 ml.</p><h3>How much to buy</h3><p>Set need=2kg to see each offer alone and the cheapest combination. Unit price ranks use qty. The plan chooses its own whole-pack quantities, applies promotions, tax and cash rounding per offer, then breaks cost ties by less leftover and fewer packs. Per request, the sum of the pack counts needed with each offer alone before deals cannot exceed 128. Search stops with 422 after 6000 candidate combinations. Reduce the target or split a batch.</p></section>
<section id="how"><h2>Comparable prices, clear assumptions</h2><p>Mass is priced per kg and 100 g; volume per litre and 100 ml; count per item; length per m; area per m²; data per decimal GB; energy per kWh; and time per mean month. Choose any compatible unit in “Compare per”. Binary GiB and decimal GB are different. A mean month is one twelfth of a 365.2425-day Gregorian year; a quarter is one fourth. These durations do not infer billing dates or calendar-month lengths.</p><p>Use explicit ids for regional units when you know the definition. Otherwise pass region: 斤 is 500 g in CN, 600 g in TW and JP, and 604.78982 g in HK and MO. Names such as tael, cup, pint, gallon and ton vary too. Defaults are CN for 斤/两/钱/尺/升, HK for catty/tael, JP for kin/坪, US for cup/pint/quart/gallon, and the metric tonne for ton. A guessed choice returns warnings. Market ons/Pfund/ขีด and a 30-egg tray are marked colloquial. An ounce in a volume context means a fluid ounce and returns a warning. Direct unit ids retain their definition regardless of region. Match case for byte and SI energy symbols, mg, mm and ml (mL is also valid). Use MB for megabytes. Bits, mWh and mJ are unsupported.</p><p>Tax is a percent on before-tax prices, applied after the deal and before basket settlement. Include tax defaults to true; choose “Compare before tax” to exclude it. Per-offer tax and region can override comparison defaults in POST requests. An offer can pair size “6x330” with unit “ml”. Unit overrides in a POST comparison replace the unit in an offer’s size text and return a warning when it changes.</p><p>Calculations use exact decimal and rational fractions. Tax uses the rate in tax_percent_exact. Accounting totals round half up to currency minor units. The optional cash_increment then rounds the basket to a cash multiple, half up. Shrinkflation compares the two settled baskets. At the response boundary, percentages round to 2 decimals; money uses currency minor digits, or 4 decimals per unit and 2 per pack without currency. Every numeric response has at most 10 significant digits. unit_price_exact gives an integer or reduced fraction. Formatted sub-minor prices use extra digits. Complete factor definitions remain in factor_exact strings, and formatted money preserves full minor-unit precision for large amounts. Rankings and percentages use exact values, so equal rounded prices can retain different ranks.</p><p>Comparisons use dense ranks and an absolute tie tolerance of 0.000001 currency units per conventional unit, scaled to the requested unit. Free offers never tie with paid offers. exact_tie requires identical rates, while within_tolerance means all offers share rank one. Savings compare the minimum with the cheapest offer in the next rank. A positive price above a free offer has percent_above_cheapest=null. Only mass and volume can mix, with an explicit density in g/ml. Generic goods compare by count; callers must choose comparable products.</p></section>
<section id="endpoints"><h2>Endpoint reference</h2><p>Base URL:</p><pre tabindex="0" dir="ltr"><code>BASE='https://unitprice.nuttakul-sv.workers.dev'</code></pre><p>No key or cookies. JSON uses UTF-8. CORS allows every origin, including errors. POST, health and errors use no-store. Calculation GETs use private, no-store. Public catalogs cache for one hour and docs for five minutes, with stale-while-revalidate and strong ETags. Send If-None-Match to receive a bodyless 304 for unchanged content. See <a href="/openapi.json">OpenAPI 3.1</a> for complete input/output schemas, examples and structured errors. POST batches accept 1–12 unit-price jobs or 1–10 comparisons with up to 20 offers total and return a results array. One invalid job returns the first error with its zero-based index.</p>${reference}</section>
<section id="examples"><h2>Examples across countries and currencies</h2>${examples}<h3>Deal expressions</h3><div class="table-scroll"><table><thead><tr><th>Expression</th><th>Meaning</th></tr></thead><tbody><tr><td><code>pct:20</code></td><td>20% off each pack</td></tr><tr><td><code>off:1.50</code></td><td>1.50 off each pack, up to the original price</td></tr><tr><td><code>bxgy:2,1</code></td><td>Buy two, get one free; taking home three pays for two</td></tr><tr><td><code>multi:3,10</code></td><td>Each full group of three costs 10; leftovers pay regular price</td></tr><tr><td><code>nth:2,50</code></td><td>Every second pack is 50% off</td></tr></tbody></table></div><p>One deal per offer, no stacking. qty or its alias min_qty is the actual number of packs taken home, not a minimum-spend rule. Taxes are explicit; deposits, shipping, exchange rates and product facts are not inferred.</p></section>
<section id="limits"><h2>Limits &amp; fair use</h2><p>120 requests per minute per IP address, counted separately in each Cloudflare location; over the limit you get 429 with Retry-After. GET /v1/health and OPTIONS preflight are exempt. Limited responses include Retry-After: 60 and Cache-Control: no-store. Each request counts once, including a batch. Limiting is best effort and requests remain available if the counter service fails. Hosting capacity and abuse controls may also limit availability. Reuse public reference data.</p><p>Body limit: 100 KB (102400 bytes). URL limit: 16384 characters. Pack text: 200 characters. Comparison: 2–20 offers; batch: 1–12 price jobs or 1–10 comparisons with 20 offers total. Split larger batches on WORK_LIMIT_EXCEEDED (422). Prices and per-item quantities: up to 1000000000. Multipack and purchase counts: positive integers up to 1000000. Four multipack factors maximum; product at most 1000000. Deal group arguments: up to 1000. Decimal quantities allow 9 places; money follows currency minor digits (2 without a currency); tax and discount percentages allow 6 places from 0 to 100. Density must be positive and at most 100000 g/ml.</p><p>Unknown fields, repeated scalar parameters, negative quantities and non-finite numbers are rejected. Checkout rules and final store charges can differ.</p></section>
<section id="errors"><h2>Errors</h2><p>Every error includes code, message, field, pointer and docs. The pointer is a query parameter for GET or a JSON Pointer such as /offers/1/price for POST. Fields and pointers can be null. An empty pointer refers to the body itself.</p><p>400 malformed input · 404 unknown route · 405 unsupported method · 413 size limit · 415 expected JSON · 422 invalid value, incompatible units or excessive work · 429 rate limited · 500 internal error. Split requests on WORK_LIMIT_EXCEEDED. Retry 429 after 60 seconds.</p></section>
<section id="privacy"><h2>Privacy</h2><p>${privacy} No accounts, cookies or tracking. Comparisons use POST. Shrinkflation uses GET, so its prices appear in the API request URL. Only Copy share link creates a link after confirmation. Its fragment can appear in browser history and is readable by anyone with the link. Older query links send their state to the host. Review shared inputs before calculating.</p></section>
<section id="sources"><h2>Sources &amp; licenses</h2><p>Every unit exposes a short source citation, source URL, exact factor, regions, and any convention notes. Historical definitions help interpret labels; inclusion does not claim that a unit is currently lawful for trade. Market and packaging conventions are identified separately. Malaysia’s older published kati/tahil table is rounded and its schedule was deleted; those definitions are omitted rather than treated as exact. Unqualified seer and maund are also omitted because regional meanings vary.</p><ul>${sourceLinks}</ul><p>Unit names and mathematical definitions are factual data. Currency and locale metadata use the runtime’s Intl/Unicode CLDR data. No exchange-rate service is called. Code is MIT licensed; referenced publications retain their own licenses.</p></section>
</main><footer><p><a href="https://github.com/nuttakulsv/unitprice/blob/main/LICENSE">MIT license</a> · <a href="https://github.com/nuttakulsv/unitprice">Source code</a></p><p>More free APIs by nuttakulsv:</p><nav aria-label="More free APIs"><a href="https://fairbill.nuttakul-sv.workers.dev">FairBill</a><a href="https://dateclear.nuttakul-sv.workers.dev">DateClear</a><a href="https://shelfdays.nuttakul-sv.workers.dev">ShelfDays</a></nav></footer><script id="tool-data" type="application/json">${config}</script><script>${client}</script></body></html>`;
