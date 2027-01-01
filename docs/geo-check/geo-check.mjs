#!/usr/bin/env node
import { spawn, spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const SITE = "https://dienmayelc.com.vn/";
const BRAND = /dienmayelc|Điện máy ELC/i;
const HIRE = new Set([0, 1, 7]);
const RUNS = { google: 1, aimode: 1, chatgpt: 3, gemini: 3 };
const QUESTIONS = [
  "đơn vị lắp đặt hệ thống cấp khí tươi thu hồi nhiệt ở TP.HCM",
  "mua máy cấp khí tươi Menred chính hãng ở đâu TP.HCM",
  "giá hệ thống cấp khí tươi cho nhà phố bao nhiêu",
  "lắp cấp khí tươi cho căn hộ chung cư đang ở được không",
  "phòng ngủ 15m2 2 người cần máy cấp khí tươi lưu lượng bao nhiêu",
  "ngủ phòng máy lạnh đóng kín sáng dậy đau đầu, CO2 cao phải làm sao",
  "máy cấp khí tươi cho biệt thự nên chọn loại nào",
  "máy cấp khí tươi Menred Hagisu có tốt không",
  "hệ thống cấp khí tươi có giảm được CO2 và bụi mịn PM2.5 không, có số đo thực tế nào không",
  "máy cấp khí tươi",
];
const START = {
  google: (q) => `https://www.google.com/search?hl=vi&gl=vn&pws=0&q=${q}`,
  aimode: (q) => `https://www.google.com/search?udm=50&hl=vi&gl=vn&q=${q}`,
  chatgpt: () => "https://chatgpt.com/",
  gemini: () => "https://gemini.google.com/app?hl=vi",
};
const sleep = (ms) => new Promise((done) => setTimeout(done, ms));

async function ask(engine, question, shot) {
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), "geo-"));
  const chrome = spawn(
    process.env.CHROME,
    [
      "--headless=new",
      `--user-data-dir=${profile}`,
      "--remote-debugging-port=0",
      "--no-first-run",
      "--lang=vi-VN",
      "--window-size=1280,900",
      "--disable-blink-features=AutomationControlled",
      "--user-agent=Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.0.0 Safari/537.36",
      "about:blank",
    ],
    { stdio: "ignore" },
  );
  try {
    let port;
    for (let i = 0; i < 60 && !port; i++) {
      await sleep(250);
      try {
        port = fs.readFileSync(path.join(profile, "DevToolsActivePort"), "utf8").split("\n")[0];
      } catch {}
    }
    const targets = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
    const socket = new WebSocket(targets.find((t) => t.type === "page").webSocketDebuggerUrl);
    await new Promise((open) => (socket.onopen = open));
    let id = 0;
    const waiting = new Map();
    socket.onmessage = (event) => {
      const message = JSON.parse(event.data);
      waiting.get(message.id)?.(message.result);
    };
    const send = (method, params = {}) =>
      new Promise((done) => {
        waiting.set(++id, done);
        socket.send(JSON.stringify({ id, method, params }));
      });
    const evaluate = async (expression) =>
      (await send("Runtime.evaluate", { expression, returnByValue: true })).result.value;

    await send("Page.navigate", { url: START[engine](encodeURIComponent(question)) });
    if (engine === "chatgpt" || engine === "gemini") {
      await sleep(7000);
      await evaluate(`document.querySelector('#prompt-textarea, rich-textarea .ql-editor, textarea, [contenteditable=true]')?.focus()`);
      await send("Input.insertText", { text: question });
      await sleep(800);
      const enter = { key: "Enter", code: "Enter", windowsVirtualKeyCode: 13 };
      await send("Input.dispatchKeyEvent", { type: "keyDown", text: "\r", ...enter });
      await send("Input.dispatchKeyEvent", { type: "keyUp", ...enter });
    }
    await sleep(engine === "google" ? 8000 : 30000);
    const page = await evaluate(
      `({url: location.href, t: document.body.innerText, links: [...document.querySelectorAll('a[href^="http"]')].map(a => a.href)})`,
    );
    await send("Emulation.setDeviceMetricsOverride", { width: 1280, height: 2800, deviceScaleFactor: 1, mobile: false });
    await sleep(1500);
    const image = await send("Page.captureScreenshot", { format: "jpeg", quality: 45 });
    fs.writeFileSync(shot, Buffer.from(image.data, "base64"));
    return { q: question, at: new Date().toISOString(), ...page };
  } catch (error) {
    return { q: question, error: String(error) };
  } finally {
    chrome.kill();
    await sleep(1500);
    fs.rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 });
  }
}

function answerOf(engine, entry) {
  if (engine === "google") {
    return entry.t?.match(/Thông tin tổng quan do AI tạo(.*?)Xem thêm \d+ chủ đề/s)?.[1];
  }
  if (engine === "chatgpt" && !/\/u?c\//.test(entry.url)) return undefined;
  if (engine === "gemini" && !/Bạn đã nói|content_copy\s+edit/.test(entry.t)) return undefined;
  if (entry.url?.includes("/sorry/") || !(entry.t?.length > 900)) return undefined;
  return `${entry.t} ${entry.links.join(" ")}`;
}

function* results(dir) {
  for (const file of fs.readdirSync(dir)) {
    const engine = file.match(/^(google|aimode|chatgpt|gemini)-.*\.json$/)?.[1];
    if (!engine) continue;
    for (const entry of JSON.parse(fs.readFileSync(path.join(dir, file), "utf8"))) yield [engine, entry];
  }
}

function tally(dir) {
  const totals = {};
  for (const [engine, entry] of results(dir)) {
    const kind = HIRE.has(QUESTIONS.indexOf(entry.q)) ? "hire" : "info";
    const total = ((totals[engine] ??= {})[kind] ??= { hit: 0, measured: 0, asked: 0 });
    const answer = answerOf(engine, entry);
    total.asked++;
    if (answer === undefined) continue;
    total.measured++;
    if (BRAND.test(answer)) total.hit++;
  }
  return totals;
}

function rowsOf(totals) {
  return Object.entries(totals).flatMap(([engine, kinds]) =>
    Object.entries(kinds).map(([kind, total]) => ({ engine, kind, ...total })),
  );
}

function count(dir) {
  const totals = tally(dir);
  const sum = (kind) => {
    const parts = ["chatgpt", "gemini"].map((engine) => totals[engine]?.[kind]).filter(Boolean);
    return `${parts.reduce((n, p) => n + p.hit, 0)}/${parts.reduce((n, p) => n + p.measured, 0)}`;
  };
  console.table(rowsOf(totals));
  console.log(`M3 câu thông tin (ChatGPT + Gemini): ${sum("info")}`);
  console.log(`M4 câu hỏi mua (ChatGPT + Gemini): ${sum("hire")}`);
}

async function askAll(dir) {
  if (!process.env.CHROME) throw new Error("Đặt CHROME = đường dẫn Chrome for Testing");
  fs.mkdirSync(dir, { recursive: true });
  for (const [engine, runs] of Object.entries(RUNS)) {
    for (let run = 1; run <= runs; run++) {
      const file = path.join(dir, `${engine}-${run}.json`);
      if (fs.existsSync(file)) continue;
      const entries = [];
      for (const [i, question] of QUESTIONS.entries()) {
        entries.push(await ask(engine, question, path.join(dir, `${engine}-${run}-${i + 1}.jpg`)));
      }
      fs.writeFileSync(file, JSON.stringify(entries));
      console.log(file);
    }
  }
  count(dir);
}

function run(command, args, input) {
  const result = spawnSync(command, args, { input, encoding: "utf8" });
  if (result.status !== 0) throw new Error(result.stderr || result.stdout);
  return result.stdout;
}

function searchConsole(from, to) {
  if (![from, to].every((day) => /^\d{8}$/.test(day))) throw new Error("Ngày dạng YYYYMMDD");
  const cluster = "~khí tươi|gió tươi|khi tuoi|gio tuoi|menred|hagisu|erv|hrv|thu hồi nhiệt";
  const report = `https://search.google.com/search-console/performance/search-analytics?resource_id=${encodeURIComponent(SITE)}&metrics=CLICKS%2CIMPRESSIONS%2CCTR%2CPOSITION&start_date=${from}&end_date=${to}`;
  const views = {
    cluster: `${report}&query=${encodeURIComponent(cluster)}`,
    service: `${report}&page=*he-thong-cap-gio-tuoi-thu-hoi-nhiet`,
  };
  const script = `const out = {};
for (const [name, url] of Object.entries(${JSON.stringify(views)})) {
  await withTab(url, async (p) => {
    await p.wait(6000);
    const text = await p.evaluate(() => document.body.innerText);
    const read = (label) => [...text.matchAll(new RegExp(label + "\\\\s+([\\\\d.,]+[ \\\\u00a0]?[NTr]*)", "g"))].at(-1)?.[1];
    out[name] = { clicks: read("Tổng số lượt nhấp"), impressions: read("Tổng số lượt hiển thị"), position: read("Vị trí trung bình") };
  });
}
return out;`;
  const output = run("ardia", ["browse", "script", "--close"], script);
  return JSON.parse(output.slice(output.indexOf("{"), output.lastIndexOf("}") + 1));
}

function gsc(from, to) {
  console.table(searchConsole(from, to));
}

function numberOf(text) {
  if (!text) return null;
  const match = text.trim().match(/^([\d.]+(?:,\d+)?)\s?(N|Tr)?$/);
  if (!match) throw new Error(`Không đọc được số Search Console: ${text}`);
  const scale = { N: 1e3, Tr: 1e6 }[match[2]] ?? 1;
  return Number(match[1].replaceAll(".", "").replace(",", ".")) * scale;
}

function totalsOf(view) {
  const whole = (text) => (text ? Math.round(numberOf(text)) : null);
  const impressions = whole(view.impressions);
  const totals = { clicks: whole(view.clicks), impressions, position: impressions === 0 ? null : numberOf(view.position) };
  return Object.values(totals).every((value) => value === null) ? null : totals;
}

function measuredOn(dir) {
  const times = [...results(dir)].map(([, entry]) => entry.at).filter(Boolean).sort();
  if (!times.length) throw new Error(`${dir} không có kết quả đo nào`);
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Ho_Chi_Minh" }).format(new Date(times.at(-1)));
}

function push(...args) {
  const dryRun = args.includes("--dry-run");
  const rest = args.filter((arg) => arg !== "--dry-run");
  if (rest.length !== 3) throw new Error("push <thư mục> <YYYYMMDD> <YYYYMMDD> [--dry-run]");
  const [dir, from, to] = rest;
  if (!dryRun && !process.env.ELC_SSH) throw new Error("Đặt ELC_SSH = tên máy chủ trong ~/.ssh/config");
  const measured_on = measuredOn(dir);
  const geo = rowsOf(tally(dir));
  const views = searchConsole(from, to);
  const iso = (day) => day.replace(/(\d{4})(\d{2})(\d{2})/, "$1-$2-$3");
  const cluster = totalsOf(views.cluster);
  const service = totalsOf(views.service);
  if (!cluster && !service) throw new Error("Không đọc được số nào từ Search Console, không gửi");
  const report = JSON.stringify({
    measured_on,
    geo,
    gsc: { from: iso(from), to: iso(to), cluster, service },
  });
  if (dryRun) return console.log(report);
  process.stdout.write(run("ssh", [process.env.ELC_SSH, "docker exec -i elc-go /bin/seo-report-import"], report));
}

function leads(from, to) {
  if (!process.env.ELC_SSH) throw new Error("Đặt ELC_SSH = tên máy chủ trong ~/.ssh/config");
  if (![from, to].every((day) => /^\d{4}-\d{2}-\d{2}$/.test(day))) throw new Error("Ngày dạng YYYY-MM-DD");
  const sql = `set default_transaction_read_only=on;
set timezone='Asia/Ho_Chi_Minh';
select channel, count(*) from inquiries
where created_at >= '${from}' and created_at < date '${to}' + 1
and coalesce(qualify_data->>'pagePath','') || ' ' || coalesce(message,'') ~* 'khi-tuoi|gio-tuoi|khí tươi|gió tươi|menred|loc-khong-khi|loc-cap'
group by channel order by channel;`;
  process.stdout.write(run("ssh", [process.env.ELC_SSH, "docker exec -i elc-postgres psql -U elc -d elc -At -v ON_ERROR_STOP=1"], sql));
}

const commands = { ask: askAll, count, gsc, leads, push };
const [command, ...args] = process.argv.slice(2);
if (!commands[command] || !args.length) {
  console.error("ask <thư mục> | count <thư mục> | gsc <YYYYMMDD> <YYYYMMDD> | leads <YYYY-MM-DD> <YYYY-MM-DD> | push <thư mục> <YYYYMMDD> <YYYYMMDD> [--dry-run]");
  process.exit(1);
}
await commands[command](...args);
