"use strict";

const path = require("node:path");

const callback = "const onRecoverableError = (error)=>";
const report = "(0, _reportglobalerror.reportGlobalError)(cause);";
const evidenceModule = path.join(__dirname, "react-recoverable-error.ts");

// Next reports the original error to window but drops React's second argument.
// Keep Next's normal reporting and attach the stack to the same error receipt.
module.exports = function nextRecoverableErrorLoader(source) {
  if (!source.includes(callback) || !source.includes(report)) {
    this.emitWarning(new Error("Next recoverable error callback has changed"));
    return source;
  }
  return source
    .replace(callback, "const onRecoverableError = (error, errorInfo)=>")
    .replace(
      report,
      `require(${JSON.stringify(evidenceModule)}).recordRecoverableComponentStack(cause, errorInfo?.componentStack);\n    ${report}`,
    );
};
