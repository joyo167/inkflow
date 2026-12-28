"use strict";
const main = document.querySelector("main");
const reset = document.querySelector("#reset");
const routes = ["order", "batch", "system"];
let data;
const fmt = (g, places = 3) =>
  (g / 1000).toLocaleString("en-US", {
    minimumFractionDigits: places,
    maximumFractionDigits: places,
  });
const day = (s) =>
  new Date(s + "T00:00:00Z").toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
const arrow = '<span aria-hidden="true">→</span>';
const paths = {
  calendar: "M5 5h14v15H5z M5 10h14 M9 3v4 M15 3v4",
  check: "m4 12 5 5L20 6",
  alert: "M12 3 2 21h20L12 3z M12 9v5 M12 17v.2",
  db: "M4 6c0-4 16-4 16 0s-16 4-16 0v12c0 4 16 4 16 0V6 M4 12c0 4 16 4 16 0",
  clock: "M3 12a9 9 0 1 1 18 0 9 9 0 1 1-18 0 M12 7v5l4 2",
  math: "M5 2h14v20H5z M9 6h6 M9 11h.1 M12 11h.1 M15 11h.1 M9 15h.1 M12 15h.1 M15 15h.1 M9 18h.1 M12 18h.1 M15 18h.1",
};
const ico = (name) =>
  `<svg aria-hidden="true" viewBox="0 0 24 24"><path d="${paths[name]}"/></svg>`;
function table(title, heads, rows) {
  return `<div class="records"><table><caption>${title}</caption><thead><tr>${heads.map((h) => `<th scope="col">${h}</th>`).join("")}</tr></thead><tbody>${rows.map((row) => `<tr>${row.map((v, i) => `<td data-label="${heads[i]}">${v}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
}
function order(o, late, view) {
  const result = late ? o.slow : o.base;
  const date = late ? o.delayed : o.expected;
  const scenario = late ? "Slower" : "Expected";
  const pigment = `Pigment ${o.pigment}`;
  const gap = fmt(o.gap, 0);
  const required = fmt(o.required, 0);
  const opening = fmt(o.opening, 0);
  const original = `<div class="kicker">Production plan <i></i> Order ${o.sale}</div>
 <h1>Will order ${o.sale} be ready if ${pigment} arrives late?</h1>
 <div class="meta">${ico("calendar")} July 6, 2025 planning origin <i></i> Plant ${o.plant} <i></i> Committed supply</div>`;
  const controls = `<div class="choice" role="group" aria-label="Receipt timing">
 <button data-scenario="expected" aria-pressed="${!late}">Expected <small>${day(o.expected)}</small></button>
 <button data-scenario="slower" aria-pressed="${late}">Slower <small>${day(o.delayed)}</small></button></div>`;
  const timeline = `<div class="timeline" role="img" aria-label="Expected July 11 at batch start. Week ends July 13. Slower receipt July 15.">
 <div class="track"></div><div class="milestones">
 ${[
   [o.expected, "Expected", "receipt"],
   [o.end, "Week end", "cutoff"],
   [o.delayed, "Slower", "receipt"],
 ]
   .map(
     ([dt, label], i) =>
       `<div class="point ${i === 1 ? "end" : dt === date ? "now" : ""}"><b>${day(dt)}</b><em></em><span>${label}</span></div>`,
   )
   .join("")}</div></div>`;
  const resultCard = `<section class="panel hero">
 <div class="row"><h2>Receipt scenario</h2>${controls}</div>
 <p>Compare the median lead time with a slower, 90th-percentile receipt. The batch schedule stays fixed.</p>
 <div class="balance"><div><span>Ink ${o.ink} outstanding on ${day(o.end)}</span><strong>${fmt(result)} <small>kg</small></strong></div>
 <b class="status">${ico(late ? "alert" : "check")}${late ? "Batch blocked" : "Ready by week end"}</b></div>
 ${timeline}
 <div class="note">${ico("clock")}<span>${late ? `${o.po} would arrive four days after the ${day(o.start)} start, two days beyond week end.` : `${o.po} would arrive in time for the ${day(o.start)} start. The batch covers the remaining demand.`}</span></div>
 </section>`;
  const action = `<section class="panel action">
 <div class="mini">${ico("db")} Material check</div>
 <h2>${pigment} · ${o.po}</h2>
 <div class="values"><span>Opening stock <b>${opening} kg</b></span><span>Recipe ${o.recipe} needs <b>${required} kg</b></span></div>
 <div class="meter"><div></div></div><div class="legend">${gap} kg needed from the receipt</div>
 <p><b>${late ? `${gap} kg short at batch start.` : "No shortage at batch start."}</b> ${late ? `Batch ${o.batch} cannot start without the pigment.` : `The ${fmt(o.receipt, 0)} kg receipt closes the gap before charging.`}</p>
 <a class="primary" href="#order/${late ? "slower" : "expected"}/math">${ico("math")} Inspect calculation ${arrow}</a>
 <a class="secondary" href="#order/${late ? "slower" : "expected"}/records">Open evidence ${arrow}</a>
 </section>`;
  const resultView = `<div class="grid">${resultCard}${action}</div>
 <aside><b>Planner action</b><span>Check ${o.po} before relying on batch ${o.batch}. The plan assumes same-day inspection and release. Readiness at the plant does not guarantee delivery.</span></aside>`;
  const trail = `<section class="panel detail">
 ${table(
   "Order and supply evidence",
   ["Source", "Record", "Date", "Quantity or event"],
   [
     [
       "Sales line",
       `${o.sale} · ${o.line}`,
       day(o.placed),
       `${fmt(o.ordered)} kg of Ink ${o.ink}`,
     ],
     [
       "Dispatches to date",
       `Line ${o.line}`,
       `Through ${day(data.origin)}`,
       `${fmt(o.dispatched)} kg dispatched`,
     ],
     [
       "Purchase line",
       o.po,
       `Issued ${day(o.issue)}`,
       `${fmt(o.receipt)} kg of ${pigment}`,
     ],
     [
       "Opening ledger",
       `Plant ${o.plant}`,
       day(data.origin),
       `${opening} kg of ${pigment}`,
     ],
     [
       "Proposed batch",
       o.batch,
       day(o.start),
       `Recipe ${o.recipe} requires ${required} kg of ${pigment}`,
     ],
     [
       "Modeled receipt",
       `${o.po} · ${scenario}`,
       day(date),
       late ? "After the planned charge" : "Before the planned charge",
     ],
     [
       "Saved week end",
       `Line ${o.line}`,
       day(o.end),
       `${fmt(result)} kg unfilled`,
     ],
   ],
 )}
 <p>All dates in 2025, Tokyo calendar. The proposed batch and arrival dates come from a saved plan. No actual delivery outcome is included.</p>
 <a href="#system">Follow the data through the warehouse ${arrow}</a></section>`;
  const math = `<section class="panel detail">
 <div class="mini">${scenario} receipt · ${day(date)} · Plant ${o.plant}</div>
 <h2>How the order balance changes</h2>
 <div class="steps">
 <div><b>01 &nbsp; Remaining Ink ${o.ink}</b><strong>${fmt(o.ordered)} − ${fmt(o.dispatched)} = ${fmt(o.demand)} kg</strong><p>Ordered less dispatched by July 6 on line ${o.line}.</p></div>
 <div><b>02 &nbsp; ${pigment} needed</b><strong>${required} − ${opening} = ${gap} kg</strong><p>Recipe ${o.recipe} needs ${required} kg. ${o.po} ${late ? "misses" : "meets"} the ${day(o.start)} start.</p></div>
 <div><b>03 &nbsp; Finished ink outstanding</b><strong>${fmt(o.demand)} − ${fmt(o.demand - result)} = ${fmt(result)} kg</strong><p>${o.batch} ${late ? "is blocked. No ink is assigned." : `releases ${fmt(o.output)} kg in the plan, enough for this line.`}</p></div>
 </div><aside><b>Different materials</b><span>The ${gap} kg gap concerns a single ingredient. A missing ingredient can stop an entire batch of finished ink.</span></aside>
 <a href="#order/${late ? "slower" : "expected"}/records">Open evidence ${arrow}</a></section>`;
  return `<div class="${late ? "late" : "normal"}">${original}${view ? `<div class="row sub"><a href="#order/${late ? "slower" : "expected"}">← Back to comparison</a>${controls}</div>${view === "math" ? math : trail}` : resultView}</div>`;
}
function batch(h) {
  return `<div class="kicker">Independent investigation <i></i> Batch ${h.batch}</div>
 <h1>When did the factory know about the hold?</h1>
 <p>Recorded history for Ink ${h.ink} at WH-6. This lot is unrelated to the July order investigation.</p>
 <div class="grid history"><section class="panel"><h2>Batch ${h.batch} · Mass balance</h2>
 <div class="equation">${fmt(h.input)} − ${fmt(h.loss)} − ${fmt(h.recovery)} = <b>${fmt(h.output)} kg</b></div>
 <p>Input less process loss and recoverable material gives the released output.</p>
 ${table(
   "Dispatches from the finished lot",
   ["Shipment", "Order", "Dispatched", "Ink kg"],
   h.dispatches.map((r) => [r.shipment, r.sale, day(r.day), fmt(r.grams)]),
 )}
 <div class="note">${ico("db")}<b>${fmt(h.output)} − ${h.dispatches.map((r) => fmt(r.grams)).join(" − ")} = ${fmt(h.held)} kg held</b></div></section>
 <section class="panel"><div class="mini">Quality hold ${h.hold}</div><h2>What changed overnight?</h2>
 <div class="events"><b>${day(h.effective)}, 2025 · Effective</b><p>Both shipments left on the effective date. The hold was still unknown to the planner.</p>
 <b>${day(h.known)}, 2025 · First known</b><p>The remaining ${fmt(h.held)} kg became unavailable. No release was recorded by close.</p></div>
 <a href="#system">Inspect data checks ${arrow}</a></section></div>
 <aside><b>Review both dispatches</b><span>The notification arrived later. The records cannot establish that staff knowingly shipped held stock.</span></aside>`;
}
function system() {
  const a = data.engineering;
  return `<div class="kicker">Engineering <i></i> Watermark ${data.watermark}</div>
 <h1>How does an order become evidence?</h1><p>The full application runs locally. This snapshot reads a small verified export and makes no API requests.</p>
 <section class="panel pipeline">${[
   ["Operations", "Synthetic orders, recipes, lots and movements"],
   ["Parquet", "Immutable extracts and ordered changes"],
   ["PostgreSQL", "Versioned records and reporting tables"],
   ["dbt checks", "Test keys, quantities and relationships"],
   ["Local API", "Pin a publication and read saved plans"],
   ["Planner", "Inspect scenarios and trace the source"],
 ]
   .map(
     ([name, body], i) =>
       `<div><span>0${i + 1}</span><h2>${name}</h2><p>${body}</p></div>`,
   )
   .join("")}</section>
 <div class="grid audit"><section class="panel"><div class="mini">Recovery evidence · Dec 25, 2026</div><h2>What matched after replay?</h2>
 <p>${a.objects} verified Azure Blob archive objects and ${data.watermark} journal events restored the local publication. Azure provided archive storage only.</p>
 <div class="numbers"><div><b>${a.silver}</b>Silver entities</div><div><b>${a.analytics}</b>Analytical models</div><div><b>${a.desks}</b>Reporting relations</div></div>
 <div class="note">${ico("check")}Zero missing or extra rows in both directions.</div></section>
 <section class="panel"><div class="mini">Limits of the comparison</div><h2>One improvement in ${a.weeks} weeks</h2>
 <p>Integer scheduling reduced urgent shortfall by ${fmt(a.delta)} kg on September 21, 2025. The other ${a.weeks - 1} independent starts tied with earliest deadline first.</p>
 <p><b>${a.before} → ${a.after} whole orders ready</b> at checkpoints on that date. A smaller mass shortfall can leave fewer complete orders ready.</p>
 <a href="#order/slower">Return to order 74858 ${arrow}</a></section></div>`;
}
function render() {
  const [tab, mode, view] = location.hash.slice(1).split("/");
  const current = routes.includes(tab) ? tab : "order";
  routes.forEach((t) => {
    const el = document.getElementById(t);
    if (t === current) el.setAttribute("aria-current", "page");
    else el.removeAttribute("aria-current");
  });
  const focused =
    main.contains(document.activeElement) &&
    document.activeElement.dataset.scenario;
  main.innerHTML =
    current === "system"
      ? system()
      : current === "batch"
        ? batch(data.history)
        : order(
            data.order,
            mode !== "expected",
            ["math", "records"].includes(view) ? view : "",
          );
  if (focused)
    main.querySelector("[aria-pressed=true]")?.focus({ preventScroll: true });
  else {
    window.scrollTo(0, 0);
    if (location.hash) main.focus({ preventScroll: true });
  }
}
async function init() {
  try {
    const r = await fetch("./evidence.json", {
      cache: "no-store",
      redirect: "error",
    });
    if (!r.ok) throw Error();
    const bytes = await r.arrayBuffer();
    const sha = await crypto.subtle.digest("SHA-256", bytes);
    if (
      Array.from(new Uint8Array(sha), (n) =>
        n.toString(16).padStart(2, "0"),
      ).join("") !== "086718aba69405eb64dc868b2dbc25f603f0f899f54c8e18c89194c12959d0af"
    )
      throw Error();
    data = JSON.parse(new TextDecoder().decode(bytes));
    if (
      data.version !== "8a.1" ||
      data.watermark !== 37 ||
      data.origin !== "2025-07-06" ||
      data.scenario !== "committed-integer"
    )
      throw Error();
    main.addEventListener("click", (e) => {
      const target = e.target.closest("[data-scenario]");
      if (target)
        location.hash = [
          "order",
          target.dataset.scenario,
          location.hash.split("/")[2],
        ]
          .filter(Boolean)
          .join("/");
    });
    window.addEventListener("hashchange", render);
    reset.onclick = () => {
      location.hash = "order";
      render();
    };
    render();
  } catch {
    main.innerHTML =
      '<h1 role="alert">Evidence unavailable</h1><p>Open the complete snapshot on loopback or HTTPS. Check the evidence file and refresh.</p>';
  }
}
init();
