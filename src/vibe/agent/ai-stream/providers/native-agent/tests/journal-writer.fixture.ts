import {
  AgentStatus,
  CodingAgentProvider,
} from "../../../../coding-agent/enum";
import { startJournalTurn } from "../runtime/journal";

const [dir, name, count] = process.argv.slice(2);
if (dir && name) {
  const turn = startJournalTurn(dir, name, CodingAgentProvider.CODEX);
  try {
    for (let index = 0; index < Number(count); index++) {
      turn.progress("message", `message ${index}`);
      turn.progress("tool", `tool ${index}`);
    }
    if (count !== "abandon") {
      turn.finish(AgentStatus.COMPLETED);
    }
  } finally {
    turn.close();
  }
}
