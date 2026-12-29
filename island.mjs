// Island kecil yang mengambil kotak kontribusi GitHub, menyimpannya di badan, dan makin panjang.
// GITHUB_TOKEN=... node island.mjs <akun> <keluaran.svg>   Pilihan lewat env: AKSEN, LATAR, BAHASA (id/en)
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
const [akun, keluar = "dist/island.svg"] = process.argv.slice(2), hex = (nama, bawaan) => { const v = process.env[nama] || bawaan; if (!/^#[0-9a-f]{6}$/i.test(v)) throw new Error(`${nama} harus seperti ${bawaan}`); return v; };
if (!akun || !process.env.GITHUB_TOKEN) throw new Error("Pakai: GITHUB_TOKEN=... node island.mjs <akun> [keluaran.svg]");
const CYAN = hex("AKSEN", "#7CF7FF"), LATAR = hex("LATAR", "#08161C"), INGGRIS = process.env.BAHASA === "en";
/** Campuran latar dan aksen, supaya semua warna ikut pilihan pengguna. */
const campur = (q) => "#" + [1, 3, 5].map((i) => Math.round(parseInt(LATAR.slice(i, i + 2), 16) * (1 - q) + parseInt(CYAN.slice(i, i + 2), 16) * q).toString(16).padStart(2, "0")).join("");
const r = await fetch("https://api.github.com/graphql", { method: "POST", headers: { authorization: `bearer ${process.env.GITHUB_TOKEN}`, "content-type": "application/json" }, body: JSON.stringify({ query: "query($a:String!){user(login:$a){contributionsCollection{contributionCalendar{totalContributions weeks{contributionDays{weekday contributionCount contributionLevel}}}}}}", variables: { a: akun } }) });
const kal = (await r.json()).data?.user?.contributionsCollection?.contributionCalendar; if (!kal) throw new Error(`Data kontribusi tidak terbaca (${r.status})`);

const J = 16, K = 12, KIRI = 34, ATAS = 34, KOSONG = campur(0.09), WARNA = { NONE: KOSONG, FIRST_QUARTILE: campur(0.32), SECOND_QUARTILE: campur(0.52), THIRD_QUARTILE: campur(0.74), FOURTH_QUARTILE: CYAN }, HITAM = "#07090D";
const kolom = kal.weeks.length, W = KIRI * 2 + kolom * J, H = ATAS + 7 * J + 40, BARIS = 5.2, TURUN = 0.45, AKHIR = 3, T = 7 * BARIS + 6 * TURUN + AKHIR;
const n = (x) => String(+x.toFixed(4)), kt = (a) => a.map((x) => n(Math.min(1, x / T))).join(";"), x0 = KIRI - 14, x1 = W - KIRI + 10, mulai = (b) => b * (BARIS + TURUN), yB = (b) => ATAS + b * J + K / 2;
const anim = (attr, nilai, waktu, lain = "") => `<animate attributeName="${attr}" values="${nilai.join(";")}" keyTimes="${kt(waktu)}" dur="${T}s" repeatCount="indefinite"${lain}/>`;
const geser = (nilai, waktu) => `<animateTransform attributeName="transform" type="translate" values="${nilai.join(";")}" keyTimes="${kt(waktu)}" dur="${T}s" repeatCount="indefinite"/>`;

// Jumlah per baris menentukan panjang badan di tiap saat.
const L0 = 30, L1 = 74, perBaris = Array(7).fill(0); kal.weeks.forEach((m) => m.contributionDays.forEach((h) => { perBaris[h.weekday] += h.contributionCount; }));
const panjang = (q) => L0 + ((L1 - L0) * q) / Math.max(1, kal.totalContributions), sebelum = (b) => perBaris.slice(0, b).reduce((a, c) => a + c, 0);
/** Kotak melompat dari depan Island ke atas badannya, lalu masuk. Gambarnya di belakang badan, jadi terlihat tersimpan. */
const LOMPAT = 0.36, LAJU = (x1 - x0) / BARIS; let sel = "", kotak = "";
kal.weeks.forEach((m, i) => m.contributionDays.forEach((h) => {
  const b = h.weekday, x = KIRI + i * J, y = ATAS + b * J, isi = WARNA[h.contributionLevel] ?? KOSONG;
  sel += `<rect x="${x}" y="${y}" width="${K}" height="${K}" rx="3" fill="${KOSONG}"/>`; if (!h.contributionCount) return;
  const p = (x + K / 2 - x0) / (x1 - x0), maju = b % 2 ? 1 - p : p, ke = b % 2 ? -1 : 1, setengah = panjang(sebelum(b) + perBaris[b] * maju) / 2;
  const t = Math.max(mulai(b), mulai(b) + maju * BARIS - (setengah + 9) / LAJU), dx = ke * (x0 + (t + LOMPAT - mulai(b)) * LAJU - x0 - maju * (x1 - x0));
  const wkt = [0, t, t + LOMPAT * 0.5, t + LOMPAT * 0.8, t + LOMPAT, T - 0.6, T];
  kotak += `<g>${geser(["0 0", "0 0", `${n(dx * 0.55)} -23`, `${n(dx * 0.85)} -19`, `${n(dx)} -5`, "0 0", "0 0"], wkt)}<rect x="${x}" y="${y}" width="${K}" height="${K}" rx="3" fill="${isi}">${anim("opacity", [1, 1, 1, 1, 0, 0, 1], wkt)}</rect></g>`;
}));

// Jalan bolak-balik per baris; badan memanjang sesuai jumlah yang sudah diambil.
const pos = [], wk = [], lebar = [], wl = [], arah = [], wa = []; let ambil = 0; const L = () => n(panjang(ambil));
for (let b = 0; b < 7; b++) { const [a, z] = b % 2 ? [x1, x0] : [x0, x1], t = mulai(b); pos.push(`${a} ${yB(b)}`, `${z} ${yB(b)}`); wk.push(t, t + BARIS); lebar.push(L()); ambil += perBaris[b]; lebar.push(L()); wl.push(t, t + BARIS); arah.push(`${b % 2 ? -5 : 5} 0`, `${b % 2 ? -5 : 5} 0`); wa.push(t, t + BARIS); }
pos.push(pos.at(-1), `${x0} ${yB(0)}`); wk.push(T - 0.6, T); lebar.push(lebar.at(-1), String(L0)); wl.push(T - 0.6, T); arah.push("0 0", "5 0"); wa.push(T - 0.6, T);
const kaki = (s) => `<g transform="translate(${s * 5.5} 9)"><g><path d="M0 0V6" stroke="${CYAN}" stroke-width="4.6" stroke-linecap="round"/><path d="M0 0V6" stroke="${HITAM}" stroke-width="2.8" stroke-linecap="round"/><animateTransform attributeName="transform" type="rotate" values="${s * 24};${-s * 24};${s * 24}" dur=".42s" repeatCount="indefinite"/></g></g>`;
const tangan = (s) => `<g>${geser(lebar.map((l) => `${n((s * l) / 2)} 0`), wl)}<g><path d="M0 1L${s * 6} -4" stroke="${CYAN}" stroke-width="4.6" stroke-linecap="round"/><path d="M0 1L${s * 6} -4" stroke="${HITAM}" stroke-width="2.8" stroke-linecap="round"/><animateTransform attributeName="transform" type="rotate" values="-20;16;-20" dur=".42s" repeatCount="indefinite"/></g></g>`;
const mata = (s) => `<rect x="${s * 5 - 2.4}" y="-5.5" width="4.8" height="10" rx="2.4" fill="${CYAN}"><animate attributeName="height" values="10;10;1.4;10;10" keyTimes="0;.9;.94;.98;1" dur="3.4s" repeatCount="indefinite"/><animate attributeName="y" values="-5.5;-5.5;-1.2;-5.5;-5.5" keyTimes="0;.9;.94;.98;1" dur="3.4s" repeatCount="indefinite"/></rect>`;
/** Kotak kecil di dalam badan: muncul begitu badan cukup panjang untuk memuatnya. */
const simpanan = [17.5, 23.5, 29.5].flatMap((d, i) => { const k = lebar.findIndex((l, q) => q < 14 && +l >= 2 * (d + 6.5)); if (k < 1) return []; const a = +lebar[k - 1], z = +lebar[k], t = wl[k - 1] + ((2 * (d + 6.5) - a) / Math.max(0.001, z - a)) * (wl[k] - wl[k - 1]);
  return [-1, 1].map((s) => `<rect x="${s * d - 2.2}" y="-2.2" width="4.4" height="4.4" rx="1.2" fill="${campur([0.95, 0.7, 0.45][i])}" opacity="0">${anim("opacity", [0, 0, 1, 1, 0, 0], [0, t, t + 0.25, T - 0.6, T - 0.3, T])}</rect>`); }).join("");
const robot = `<g transform="translate(${x0} ${yB(0)})">${geser(pos, wk)}<g transform="translate(0 -5)">${kaki(-1)}${kaki(1)}<g><animateTransform attributeName="transform" type="translate" values="0 0;0 -1.4;0 0" dur=".21s" repeatCount="indefinite"/>${tangan(-1)}${tangan(1)}<rect x="${-L0 / 2}" y="-11" width="${L0}" height="22" rx="11" fill="${HITAM}" stroke="${CYAN}" stroke-width="1.3">${anim("x", lebar.map((l) => n(-l / 2)), wl)}${anim("width", lebar, wl)}</rect>${simpanan}<g>${geser(arah, wa)}${mata(-1)}${mata(1)}</g></g></g></g>`;
mkdirSync(dirname(keluar), { recursive: true });
writeFileSync(keluar, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${INGGRIS ? `Island collecting ${kal.totalContributions} GitHub contributions` : `Island mengambil ${kal.totalContributions} kontribusi GitHub`}"><rect width="${W}" height="${H}" rx="14" fill="${LATAR}"/>${sel}${kotak}${robot}<text x="${KIRI}" y="${H - 13}" font-family="'Segoe UI',Ubuntu,Helvetica,Arial,sans-serif" font-size="13" font-weight="600" fill="${campur(0.7)}">${INGGRIS ? `${kal.totalContributions.toLocaleString("en-US")} contributions in the last year` : `${kal.totalContributions.toLocaleString("id-ID")} kontribusi setahun terakhir`}</text></svg>\n`);
console.log(keluar, kolom, "minggu", kal.totalContributions, "kontribusi", `${T.toFixed(1)} dtk`);
