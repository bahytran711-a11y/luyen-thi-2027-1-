import fs from "fs";
import path from "path";

const ignoredDirs = new Set([".git", "node_modules", ".github"]);

function walkHtmlFiles(dir, baseDir = "") {
  let results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (ignoredDirs.has(entry.name)) continue;
    const fullPath = path.join(dir, entry.name);
    const relPath = baseDir ? `${baseDir}/${entry.name}` : entry.name;
    if (entry.isDirectory()) {
      results = results.concat(walkHtmlFiles(fullPath, relPath));
    } else if (entry.name.toLowerCase().endsWith(".html") && entry.name.toLowerCase() !== "index.html") {
      results.push(relPath);
    }
  }
  return results;
}

const files = walkHtmlFiles(".").sort((a, b) => a.localeCompare(b, "vi"));
console.log("Các file .html tìm thấy:", files);

const subjectMap = {
  toan: "Toán",
  ly: "Vật lý",
  vatly: "Vật lý",
  anh: "Tiếng Anh",
  tienganh: "Tiếng Anh",
  vact: "Tổng hợp V-ACT",
};

const exams = files.map((file, idx) => {
  const fileNameOnly = path.basename(file, path.extname(file));
  const firstToken = (fileNameOnly.split(/[-_\s]+/).filter(Boolean)[0] || "").toLowerCase();
  const subject = subjectMap[firstToken] || "Khác";
  const title = fileNameOnly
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
