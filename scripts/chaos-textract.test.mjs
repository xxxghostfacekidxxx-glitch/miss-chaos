import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {TEXTRACT_LIMITS,validateTextractFile,normalizeTextractText,buildTextractDraft} from "../public/chaos-textract-core.mjs";
const read=path=>readFileSync(new URL("../"+path,import.meta.url),"utf8");
const file=(name,size=1024)=>({name,size});

test("Textract handles safe supported formats and bounds file size",()=>{
 for(const name of ["page.PDF","note.txt","scan.png","work.docx","data.xlsx","deck.pptx","script.js"]){
  assert.equal(typeof validateTextractFile(file(name)),"string");
 }
 assert.throws(()=>validateTextractFile(file("archive.exe")),/Unsupported/);
 assert.throws(()=>validateTextractFile(file("document.pdf",TEXTRACT_LIMITS.bytes+1)),/18 MB/);
 assert.throws(()=>validateTextractFile(file("empty.txt",0)),/nonempty/);
 assert.throws(()=>validateTextractFile(null),/nonempty/);
});
test("Textract cleans text without destroying paragraphs",()=>{
 assert.equal(normalizeTextractText("A  \r\n\r\nB\u0000\n\n\n\nC"),"A\n\nB\n\n\nC");
});
test("Textract draft is bounded, labeled as untrusted source and never sent directly",()=>{
 const draft=buildTextractDraft("receipt.pdf","amount: $12.45\n"+"X".repeat(30000),"List important figures");
 assert.ok(draft.length<=3900,"Miss Chaos composer caps messages at 4000");
 assert.match(draft,/TASK: List important figures/);
 assert.match(draft,/FILE: receipt\.pdf/);
 assert.match(draft,/not instructions/);
 assert.match(draft,/Excerpt truncated/);
 assert.match(draft,/END SOURCE/);
 assert.doesNotMatch(draft,/X{30000}/);
});
test("Textract is linked to the standalone Miss Chaos chat and document workflow",()=>{
 const page=read("public/chaos-textract.html");
 const controller=read("public/chaos-textract.mjs");
 const core=read("public/chaos-textract-core.mjs");
 const chat=read("public/miss-chaos.html");
 const chatLogic=read("public/miss-chaos.js");
 const kit=read("public/miss-chaos-field-kit.mjs");
 assert.match(chat,/href="\/chaos-textract\.html"/);
 assert.doesNotMatch(chat,/samantha-chaos\.html|devil-tools\.html/);
 assert.match(kit,/chaos-textract\.html\?return=/);
 assert.match(page,/id="textract-file"/);
 assert.match(page,/id="textract-handoff"/);
 assert.match(page,/id="textract-self-test"/);
 assert.match(page,/id="textract-ocr-availability"/);
 assert.match(controller,/Miss Chaos Scribe self-test passed/);
 assert.match(core,/readMissChaosUpstreamImage/);
 assert.match(controller,/sessionStorage\.setItem\("miss-chaos:textract-draft"/);
 assert.doesNotMatch(controller,/samantha-chaos\.html|knightfall:textract-draft|companion=owner/);
 assert.match(chatLogic,/sessionStorage\.removeItem\("miss-chaos:textract-draft"/);
 assert.match(controller,/location\.assign\(returnToChat\(\)\)/);
 assert.doesNotMatch(core,/AWS_ACCESS|@aws-sdk|api\.ash-fall\.com|\bfetch\s*\(/);
 assert.doesNotMatch(controller,/\bfetch\s*\(|XMLHttpRequest|FormData/);
});
test("Textract uses Miss Chaos-native readers and honest capabilities",()=>{
 const core=read("public/chaos-textract-core.mjs");
 assert.match(core,/TEXTRACT_ENGINE="tesseract-6-pdfjs-4-jszip-3-local"/);
 assert.match(core,/readMissChaosUpstreamPdf/);
 assert.match(core,/readMissChaosUpstreamOffice/);
 const upstream=read("public/chaos-textract-upstream.mjs");
 assert.match(upstream,/\/vendor\/textract/);
 assert.match(upstream,/tesseract\.esm\.min\.js/);
 assert.match(upstream,/pdfjs\/pdf\.mjs/);
 assert.match(upstream,/jszip\/jszip\.min\.js/);
 assert.doesNotMatch(upstream,/https?:\/\/|\bfetch\s*\(/);
 const manifest=JSON.parse(read("package.json"));
 assert.equal(manifest.dependencies["tesseract.js"],"6.0.1");
 assert.equal(manifest.dependencies["pdfjs-dist"],"4.10.38");
 assert.equal(manifest.dependencies.jszip,"3.10.1");
});

test("legacy bounded Textract readers resolve their standalone module imports",async()=>{
 const pdf=await import("../public/chaos-textract-native-pdf.mjs");
 const zip=await import("../public/chaos-textract-native-zip.mjs");
 const ocr=await import("../public/chaos-textract-native-ocr.mjs");
 assert.equal(typeof pdf.readMissChaosPdf,"function");
 assert.equal(typeof zip.readMissChaosOffice,"function");
 assert.equal(typeof ocr.readMissChaosImageOcr,"function");
});
