/**
 * The route that serves a turn: which supplier answers now, the switches to
 * another one in the middle of the turn, and what requests on those cost.
 */
import type { LanguageModel, ModelMessage } from "ai";

import { ApiProvider } from "../../../models/models";
import { type ChatModelOption } from "../../models";
import {
  nanoGptRouteFailoverCredits,
  nanoGptRouteFailoversStarted,
  takeNanoGptRouteFailoverCharges,
} from "../../providers/nano-gpt/nano-gpt";
import { openUncensoredRouteFailoverCredits } from "../../providers/openuncensored/openuncensored";
import type { RouteFailoverCharge } from "../../providers/routing/route-failover";
import { turnRequestType } from "../billing/run-meter";
import { nextStepCredits, usualOutputTokens } from "../billing/step-price";
import { TokenAccumulator } from "../billing/token-accumulator";
import {
  minimumOutputTokens,
  promptFitsContextWindow,
} from "../context/token-budget";
import { ProviderFactory } from "../model-choice/infra";
import {
  hasRouteRefusalFailover,
  nextRouteAfter,
  nextWiderContextRoute,
  withRouteRefusalFailover,
} from "../model-choice/route-refusal-failover";
import type { ServedRouteSwitch, StreamLoopParams } from "./state";

type RouteModel = ReturnType<StreamLoopParams["provider"]["chat"]>;

function messagesHaveImageInput(messages: readonly ModelMessage[]): boolean {
  for (const message of messages) {
    if (message.role === "user" && Array.isArray(message.content)) {
      for (const part of message.content) {
        if (
          part.type === "image" ||
          (part.type === "file" &&
            part.mediaType.toLowerCase().startsWith("image/"))
        ) {
          return true;
        }
      }
    } else if (message.role === "tool" && Array.isArray(message.content)) {
      for (const part of message.content) {
        if (part.type === "tool-result" && part.output.type === "content") {
          for (const entry of part.output.value) {
            if (
              entry.type === "image-data" ||
              entry.type === "image-url" ||
              entry.type === "image-file-id" ||
              ("mediaType" in entry &&
                typeof entry.mediaType === "string" &&
                entry.mediaType.toLowerCase().startsWith("image/"))
            ) {
              return true;
            }
          }
        }
      }
    }
  }
  return false;
}

export class TurnRoute {
  constructor(private readonly p: StreamLoopParams) {}

  /** The model whose wire receipts set the charge, when its route has them. */
  wireModel?: LanguageModel;
  /** Step-billed model whose mid-stream failovers are their own rows. */
  private failoverModel?: LanguageModel;
  private failoverCharges?: RouteFailoverCharge[];
  /** Failovers the step-billed model had started when this step began. */
  private failoversAtStepStart = 0;
  /** Routes a refusal failover moved this turn off (state.ts). */
  readonly switches: ServedRouteSwitch[] = [];

  stepStarted(): void {
    this.failoversAtStepStart = nanoGptRouteFailoversStarted(
      this.failoverModel,
    );
  }

  /** The step in flight already moved to another route. */
  stepFailedOver(): boolean {
    return (
      nanoGptRouteFailoversStarted(this.failoverModel) >
      this.failoversAtStepStart
    );
  }

  takeFailoverCharges(): Promise<RouteFailoverCharge[]> {
    if (!this.failoverModel) {
      return Promise.resolve([]);
    }
    this.failoverCharges ??= takeNanoGptRouteFailoverCharges(
      this.failoverModel,
      turnRequestType(this.p.toolExecutionContext),
      this.p.ctx.unchargedRequests,
      this.p.ctx.shownPrice,
    );
    return Promise.resolve(this.failoverCharges);
  }

  /** Mid-stream route failover requests finished so far, not yet settled. */
  finishedFailoverCredits(): number {
    const operation = turnRequestType(this.p.toolExecutionContext);
    return (
      nanoGptRouteFailoverCredits(
        this.failoverModel,
        operation,
        this.p.ctx.unchargedRequests,
        this.p.ctx.shownPrice,
      ) +
      openUncensoredRouteFailoverCredits(
        this.wireModel,
        operation,
        this.p.ctx.unchargedRequests,
        this.p.ctx.shownPrice,
      )
    );
  }

  /** From here on `next` serves the turn, and its failures name it. */
  private serve(next: ChatModelOption): void {
    this.p.modelConfig = next;
    this.p.ctx.dbWriter.servedBy(next);
  }

  /** The model of the current route. */
  build(): RouteModel {
    const { modelConfig, user, threadId } = this.p;
    const routeModel = this.p.provider.chat(modelConfig.providerModel);
    if (modelConfig.apiProvider === ApiProvider.NANO_GPT) {
      // The route model itself, never the refusal-failover wrapper below: its
      // mid-stream failover requests (and their count) live on the NanoGPT
      // model class, which the wrapper hides. Prod 2026-12-15: every
      // NanoGPT -> OpenUncensored failover request went unbilled.
      this.failoverModel = routeModel;
    }
    // A NanoGPT refusal before any output (content-policy 400, paused model
    // family 403) sends the request once to the model's next route
    // (core/route-refusal-failover.ts, shared with compaction).
    return routeModel.specificationVersion === "v4"
      ? withRouteRefusalFailover(
          routeModel,
          modelConfig,
          {
            user,
            logger: this.p.logger,
            toolExecutionContext: this.p.toolExecutionContext,
            threadId,
            source: "chat",
            timing: this.p.timing,
            shownPrice: this.p.shownPrice,
          },
          (next, provider) => {
            // The steps so far were served (and are billed) by the route
            // this request leaves; finalize gives each route its own row.
            this.switches.push({
              modelConfig: this.p.modelConfig,
              counters: TokenAccumulator.snapshot(this.p.ctx),
              providerJobCount: this.p.ctx.providerJobIds.length,
            });
            this.serve(next);
            this.p.provider = provider;
          },
        )
      : routeModel;
  }

  /** A prompt that outgrew the window goes on with a wider route of the same model. */
  async widen(
    inputTokens: number,
    messages: readonly ModelMessage[],
    recordSwitch: boolean,
  ): Promise<RouteModel | undefined> {
    const prev = this.p.modelConfig;
    const reservedOutputTokens = minimumOutputTokens(prev.maxOutputTokens);
    if (
      promptFitsContextWindow(
        inputTokens,
        prev.contextWindow,
        reservedOutputTokens,
      )
    ) {
      return undefined;
    }
    const next = await nextWiderContextRoute(
      prev,
      inputTokens,
      this.p.user,
      this.p.threadId,
      messagesHaveImageInput(messages),
      this.p.shownPrice,
    );
    if (!next) {
      return undefined;
    }
    if (recordSwitch) {
      this.switches.push({
        modelConfig: prev,
        counters: TokenAccumulator.snapshot(this.p.ctx),
        providerJobCount: this.p.ctx.providerJobIds.length,
      });
    }
    this.serve(next);
    this.p.provider = ProviderFactory.getProviderForModel(
      next,
      this.p.logger,
      this.p.toolExecutionContext,
    );
    this.p.logger.info(
      "[AI Stream] Switched to wider-context route of the same model",
      {
        threadId: this.p.threadId,
        model: next.id,
        fromProvider: prev.apiProvider,
        fromProviderModel: prev.providerModel,
        fromContextWindow: prev.contextWindow,
        toProvider: next.apiProvider,
        toProviderModel: next.providerModel,
        toContextWindow: next.contextWindow,
        inputTokens,
      },
    );
    const switchedModel = this.build();
    if (this.wireModel) {
      this.wireModel = switchedModel;
    }
    return switchedModel;
  }

  /**
   * The route of the one answer step after a route ended the turn with
   * `stop` and no answer. That route just failed this prompt, so the step goes
   * to the model's next route. Prod 2026-12-17..26: Kimi K3.1 Pro Obliteratus
   * on Venice stopped after reasoning, was asked again on Venice and stopped
   * again (H4g9I5BKynq7WET3, VPXiqxNfI8YP_hTH, Se5kQs-3iAK_iNAv) while its
   * NanoGPT route was free. Undefined keeps the current route: no other one,
   * the turn already left a route, or the balance or context does not fit it.
   */
  async recoveryRoute(
    messages: ModelMessage[],
    {
      estimateInput,
      remainingCredits,
    }: {
      estimateInput: () => Promise<number>;
      remainingCredits: () => number;
    },
  ): Promise<ChatModelOption | undefined> {
    const { modelConfig: current, modelCost, user, threadId } = this.p;
    if (!hasRouteRefusalFailover(current) || this.switches.length > 0) {
      return undefined;
    }
    const inputTokens = await estimateInput();
    const next = await nextRouteAfter(
      current,
      user,
      threadId,
      messagesHaveImageInput(messages),
      this.p.shownPrice,
      inputTokens,
      // A host below our margin comes last, and the log names it.
      { dearHost: "last", logger: this.p.logger },
    );
    if (!next) {
      return undefined;
    }
    const affordable =
      modelCost === 0 ||
      remainingCredits() + 1e-9 >=
        nextStepCredits(next, null, inputTokens, usualOutputTokens(next));
    return affordable &&
      promptFitsContextWindow(
        inputTokens,
        next.contextWindow,
        minimumOutputTokens(next.maxOutputTokens),
      )
      ? next
      : undefined;
  }

  /** Serve the rest of the turn on `next`; finished steps stay billed to the route that served them. */
  switchTo(next: ChatModelOption): RouteModel {
    this.switches.push({
      modelConfig: this.p.modelConfig,
      counters: TokenAccumulator.snapshot(this.p.ctx),
      providerJobCount: this.p.ctx.providerJobIds.length,
    });
    this.serve(next);
    this.p.provider = ProviderFactory.getProviderForModel(
      next,
      this.p.logger,
      this.p.toolExecutionContext,
      undefined,
      "chat-stream",
      this.p.timing,
    );
    return this.build();
  }
}
