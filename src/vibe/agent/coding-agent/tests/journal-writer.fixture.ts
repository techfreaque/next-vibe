import { AgentStatus, CodingAgentProvider } from "../enum";
import { AgentEventType } from "../follow/schema";
import { startJournalTurn } from "../runtime/journal";

const [dir, name, count] = process.argv.slice(2);
if (dir && name) {
  const turn = startJournalTurn(dir, name, CodingAgentProvider.CODEX);
  try {
    for (let index = 0; index < Number(count); index++) {
      turn.progress(AgentEventType.MESSAGE, `message ${index}`);
      turn.progress(AgentEventType.TOOL, "fixture tool");
    }
    if (count !== "abandon") {
      turn.finish(AgentStatus.COMPLETED);
    }
  } finally {
    turn.close();
  }
}
