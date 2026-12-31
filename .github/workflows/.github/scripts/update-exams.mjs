import fs from "fs";

const files = fs
  .readdirSync(".")
  .filter((f) => f.endsWith(".html") && f.toLowerCase() !== "index.html")
  .sort((a, b) => a.localeCompare(b, "vi"));

const subjectMap = {
  toan: "Toán",
  ly: "Vật lý",
  vatly: "Vật lý",
  anh: "Tiếng Anh",
  tienganh: "Tiếng Anh",
  vact: "Tổng hợp V-ACT",
};

const exams = files.map((file, idx) => {
  const base = file.replace(/\.html$/i, "");
  const firstToken = (base.split(/[-_]+/).filter(Boolean)[0] || "").toLowerCase();
  const subject = subjectMap[firstToken] || "Khác";
  const title = base
    .replace(/[-_]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/\b\w/g, (c) => c.toUpperCase());

  return {
    id: `EX_${String(idx + 1).padStart(3, "0")}`,
    title,
    subject,
    url: file,
    status: "Chưa làm",
  };
});

const startMarker = "// AUTO_EXAMS_START";
const endMarker = "// AUTO_EXAMS_END";

let html = fs.readFileSync("index.html", "utf8");
const startIdx = html.indexOf(startMarker);
const endIdx = html.indexOf(endMarker);

if (startIdx === -1 || endIdx === -1 || endIdx <= startIdx) {
  throw new Error("Không tìm thấy AUTO_EXAMS_START hoặc AUTO_EXAMS_END trong index.html");
}

const replacement = `${startMarker}\nconst EXAMS = ${JSON.stringify(exams, null, 2)};\n${endMarker}`;
const nextHtml =
  html.slice(0, startIdx) + replacement + html.slice(endIdx + endMarker.length);

if (nextHtml !== html) {
  fs.writeFileSync("index.html", nextHtml, "utf8");
  console.log(`Đã cập nhật ${exams.length} đề vào index.html`);
} else {
  console.log("Danh sách đề không có thay đổi");
}
