const args = process.argv.slice(2);
const after = (flag) => args[args.indexOf(flag) + 1];
const prompt = after("-p");
const resume = args.includes("--resume");
const session = after(resume ? "--resume" : "--session-id");
const write = (type, fields) =>
  process.stdout.write(
    `${JSON.stringify({ type, session_id: session, ...fields })}\n`,
  );

write("system", { subtype: "init" });
write("assistant", {
  message: { content: [{ type: "tool_use", name: "Read" }] },
});
if (prompt === "HOLD") {
  setInterval(() => undefined, 500);
} else {
  const result = `${resume ? "resumed" : "new"}:${session}:${prompt}`;
  write("assistant", {
    message: { content: [{ type: "text", text: result }] },
  });
  write("result", { result, is_error: false });
}
