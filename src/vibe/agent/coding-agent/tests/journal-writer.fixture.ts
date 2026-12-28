import { AgentStatus, CodingAgentProvider } from "../enum";
import { startJournalTurn } from "../runtime/journal";

const [dir, name, count] = process.argv.slice(2);
if (dir && name) {
  const turn = startJournalTurn(dir, name, CodingAgentProvider.CODEX);
  try {
    for (let index = 0; index < Number(count); index++) {
      turn.message(`message ${index}`);
      turn.message(`detail ${index}`);
    }
    if (count !== "abandon") {
      turn.finish(AgentStatus.COMPLETED);
    }
  } finally {
    turn.close();
  }
}
