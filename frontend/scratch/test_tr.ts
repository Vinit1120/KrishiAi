import tr from "googletrans";
console.log("tr type:", typeof tr);
console.log("tr keys:", Object.keys(tr || {}));
try {
  const res = await (tr as any).translate("Hello", { to: "hi" });
  console.log("Result:", res.text);
} catch (e) {
  console.log("Error:", e.message);
}
