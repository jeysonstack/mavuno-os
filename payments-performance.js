/* Mavuno add-on: Payments and Performance. Loaded after admin.js. */
;(() => {
const base = render, COLORS = ["#173d2d","#c6a15b","#4f8a6b","#a45a3d","#7d9bb0","#b9b5a8"];
let pays = [], sums = [];
const style = document.createElement("style");
style.textContent = ".mh-split{display:flex;flex-wrap:wrap;gap:24px;align-items:center;font-size:13px;line-height:2}.mh-pie{width:180px;height:180px;border-radius:50%;flex:none}.mh-key{display:inline-block;width:10px;height:10px;border-radius:2px;margin-right:8px}.mh-bars{display:flex;gap:14px;overflow-x:auto}.mh-week{flex:1;min-width:95px;text-align:center;font-size:11px;line-height:1.6;color:var(--muted)}.mh-pair{display:flex;gap:4px;height:150px;align-items:flex-end;justify-content:center;border-bottom:1px solid var(--line)}.mh-pair i{width:18px;border-radius:3px 3px 0 0}";
document.head.append(style);

function addView(id, label, html) {
  const sec = document.createElement("section");
  sec.id = "view-" + id; sec.className = "view"; sec.innerHTML = html;
  $("view-reports").after(sec);
  const last = [...document.querySelectorAll(".nav-link")].pop();
  const btn = last.cloneNode(false);
  btn.classList.remove("active"); btn.dataset.view = id; btn.textContent = label;
  btn.onclick = () => { show(id); $("page-title").textContent = label; };
  last.after(btn); views.push(id);
}
const panel = (title, body) => \`<div class="panel"><div class="panel-head"><h2>\${title}</h2></div>\${body}</div>\`;
const field = (label, control) => \`<div class="field"><label>\${label}</label>\${control}</div>\`;
addView("payments", "Payments",
  panel("Record payment", '<form id="mh-pay"><div class="form-grid">' + field("Order", '<select name="order" required></select>') + field("M-Pesa code", '<input name="code" required autocomplete="off">') + field("Amount (KES)", '<input name="amount" type="number" min="1" step="0.01" required>') + field("Payer’s phone (optional)", '<input name="phone" type="tel">') + '</div><button class="primary">Save payment</button></form>') +
  panel("Order balances", '<div id="mh-balances"></div>') + panel("Payments received", '<div id="mh-list"></div>'));
addView("performance", "Performance",
  '<div id="mh-totals" class="stats three"></div>' + panel("Sales by item", '<div id="mh-pie" class="mh-split"></div>') +
  panel("Last 6 weeks", '<p class="muted">Green is sales, gold is purchase costs.</p><div id="mh-weeks"></div>'));

const day = d => new Date(d).toLocaleDateString("en-KE");
const monday = d => { const x = new Date(day(d) + "T12:00"); x.setDate(x.getDate() - (x.getDay() + 6) % 7); return x.toISOString().slice(0,10); };

function charts() {
  const live = o => o.status !== "Cancelled";
  const orders = new Map([...data.orders, ...data.webOrders].filter(live).map(o => [o.id, o]));
  const lines = [
    ...data.items.map(i => ({id: i.order_id, name: data.products.find(p => p.id === i.product_id)?.name || "Other", value: Number(i.quantity) * Number(i.unit_price)})),
    ...data.webOrderItems.map(i => ({id: i.order_id, name: i.item_name, value: Number(i.line_total ?? Number(i.quantity) * Number(i.unit_price))}))
  ].filter(l => orders.has(l.id) && l.value > 0);

  const byName = {};
  lines.forEach(l => byName[l.name] = (byName[l.name] || 0) + Number(l.value));
  let parts = Object.entries(byName).sort((a, b) => b[1] - a[1]);
  if (parts.length > 6) parts = [...parts.slice(0, 5), ["All others", parts.slice(5).reduce((a, p) => a + p[1], 0)]];
  const total = parts.reduce((a, p) => a + p[1], 0);
  let at = 0;
  const slices = parts.map((p, i) => \`\${COLORS[i]} \${at}% \${at += p[1] / total * 100}%\`);
  $("mh-pie").innerHTML = total ? \`<div class="mh-pie" style="background:conic-gradient(\${slices})"></div>\` +
    "<div>" + parts.map((p, i) => \`<div><span class="mh-key" style="background:\${COLORS[i]}"></span>\${esc(p[0])}: \${money(p[1])} (\${Math.round(p[1] / total * 100)}%)</div>\`).join("") + "</div>" : '<div class="empty">No priced sales yet.</div>';

  const weeks = [5,4,3,2,1,0].map(n => { const d = new Date(); d.setDate(d.getDate() - n * 7); return {key: monday(d), sales: 0, costs: 0, count: 0}; });
  const find = d => weeks.find(w => w.key === monday(d));
  orders.forEach(o => { const w = find(o.order_date || o.created_at); if (w) w.count++; });
  lines.forEach(l => { const o = orders.get(l.id), w = find(o.order_date || o.created_at); if (w) w.sales += Number(l.value); });
  data.purchases.forEach(p => { const w = find(p.purchase_date); if (w) w.costs += Number(p.total_cost); });
  const max = Math.max(1, ...weeks.flatMap(w => [w.sales, w.costs]));
  const bar = (v, c) => \`<i style="height:\${v / max * 100}%;background:\${c}" title="\${money(v)}"></i>\`;
  $("mh-weeks").innerHTML = '<div class="mh-bars">' + weeks.map(w => \`<div class="mh-week"><div class="mh-pair">\${bar(w.sales, COLORS[0])}\${bar(w.costs, COLORS[1])}</div>\${w.key.slice(5)}<br>\${w.count} orders<br>Sales \${money(w.sales)}<br>Costs \${money(w.costs)}</div>\`).join("") + "</div>";

  const received = pays.reduce((a, p) => a + Number(p.amount), 0);
  const owed = sums.filter(s => s.status !== "Cancelled").reduce((a, s) => a + Math.max(0, Number(s.balance || 0)), 0);
  $("mh-totals").innerHTML = [["Money received", money(received)], ["Balances owed", money(owed)], ["Orders (not cancelled)", orders.size]].map(t => \`<div class="stat"><span>\${t[0]}</span><strong>\${t[1]}</strong></div>\`).join("");
}

async function extras() {
  const [p, s] = await Promise.all([
    client.from("mh_payments").select("*").eq("organization_id", org.id).order("paid_at", {ascending: false}),
    client.from("mh_order_payment_summary").select("*").eq("organization_id", org.id).order("created_at", {ascending: false})
  ]);
  if (p.error || s.error) { $("mh-balances").textContent = "Could not load payments: " + (p.error || s.error).message; return; }
  pays = p.data || []; sums = s.data || [];
  const open = sums.filter(o => o.status !== "Cancelled");
  const select = $("mh-pay").elements.order, chosen = select.value;
  select.replaceChildren(new Option("Choose an order", ""), ...open.map(o => new Option(\`\${o.order_reference || o.id.slice(0, 8)}, \${o.customer_name}\`, (o.source === "web" ? "web_order_id:" : "order_id:") + o.id)));
  select.value = chosen;
  $("mh-balances").innerHTML = table(["Order","Customer","Total","Paid","Balance"], open.map(o => \`<tr><td>\${esc(o.order_reference || o.id.slice(0, 8))}</td><td>\${esc(o.customer_name)}</td><td>\${o.total_amount == null ? "To confirm" : money(o.total_amount)}</td><td>\${money(o.amount_paid)}</td><td>\${o.balance == null ? "—" : money(o.balance)}</td></tr>\`));
  $("mh-list").innerHTML = table(["Date","M-Pesa code","Amount","Phone"], pays.map(x => \`<tr><td>\${day(x.paid_at)}</td><td>\${esc(x.mpesa_code)}</td><td>\${money(x.amount)}</td><td>\${esc(x.payer_phone || "—")}</td></tr>\`));
  charts();
}

$("mh-pay").onsubmit = async e => {
  e.preventDefault();
  const form = e.target, f = Object.fromEntries(new FormData(form)), [key, id] = f.order.split(":");
  const btn = form.querySelector("button"), code = f.code.trim().toUpperCase(), amount = Number(f.amount);
  if (!id || !Number.isFinite(amount) || amount <= 0) return alert("Choose an order and enter a valid payment amount.");
  btn.disabled = true;
  const {error} = await client.from("mh_payments").insert({organization_id: org.id, [key]: id, mpesa_code: code, amount, payer_phone: f.phone.trim() || null});
  btn.disabled = false;
  if (error) return alert(error.code === "23505" ? code + " is already recorded." : "Not saved: " + error.message);
  form.reset(); await extras(); alert("Saved payment " + code + ".");
};

render = () => { base(); extras().catch(err => alert("Payments could not load: " + err.message)); };
if (org) render();
})();