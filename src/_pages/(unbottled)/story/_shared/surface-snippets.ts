/**
 * Real, trimmed code used on the developer page.
 * Sources: src/contact/{definition,repository,route}.ts, src/contact/widget.tsx,
 * src/credits/expire/task.ts.
 * Keep in sync with those files.
 */

import { translations as contactEnglish } from "@/contact/i18n/en";

export const CONTACT_SOURCE_PATH = "src/contact";

export const CONTACT_DEFINITION = `// src/contact/definition.ts (trimmed)
const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["contact"],
  aliases: [CONTACT_FORM_ALIAS],
  // AI callers must ask the user first
  requiresConfirmation: true,
  allowedRoles: [UserRole.PUBLIC, UserRole.CUSTOMER, UserRole.ADMIN], // + partner roles
  // title, description, category, icon, tags: required too

  fields: customWidgetObject({
    render: ContactFormWidget, // one widget, every surface
    usage: { request: "data", response: true } as const,
    children: {
      message: requestField(scopedTranslation, {
        schema: z.string().superRefine((message, ctx) => {
          // Direct requests can attach a thread without a message.
          if (message.length < 10 && !isContactMessageEmpty(message)) {
            ctx.addIssue({
              code: "too_small",
              origin: "string",
              minimum: 10,
              inclusive: true,
            });
          }
        }),
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXTAREA,
        label: "form.fields.message.label",
      }),
      // name, email, subject, priority: same pattern
      success: responseField(scopedTranslation, {
        schema: translatedValueSchema,
        type: WidgetType.ALERT,
      }),
    },
  }),
  errorTypes: { /* all 9 EndpointErrorTypes, required */ },
  successTypes: { /* title + description */ },
  examples: { /* typed request + response samples */ },
});`;

export const CONTACT_REPOSITORY = `// src/contact/repository.ts (excerpts)
export class ContactRepository {
  static async submitContactForm(
    input: ContactRequest,
    user: JwtPayloadType,
    locale: CountryLanguage,
    logger: EndpointLogger,
    t: ContactT,
    request?: Pick<NextRequest, "headers" | "nextUrl">,
    /** The chat the call runs in (AI tool calls): "share this chat" target. */
    currentChat?: Pick<ToolExecutionContext, "threadId" | "rootFolderId">,
  ): Promise<ResponseType<ContactResponse>> {
    const data = currentChat
      ? withCurrentChatThread(input, currentChat)
      : input;
    if (data.shareThread && !data.threadId) {
      return withRouteFailureSource(
        fail({
          message: t("threadAttachment.errors.invalidUpload"),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        }),
        "handler-result",
        "contact-missing-shared-thread",
      );
    }
    if (isContactMessageMissing(data)) {
      logger.warn("Rejected contact form submission with an empty message", {
        leadId: user.leadId,
        subject: data.subject,
      });
      return withRouteFailureSource(
        fail({
          message: t("errors.validation.messageEmpty"),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        }),
        "handler-result",
        "contact-empty-message",
      );
    }

    try {
      // … permissions, rate limits and attachment preparation
      // The ticket, opening message and consented snapshot commit together.
      const attachmentId = attachment ? crypto.randomUUID() : undefined;
      const contact = await db.transaction(async (tx) => {
        const [created] = await tx
          .insert(contacts)
          .values({
            name: data.name,
            email: email ?? null,
            subject: data.subject,
            category: ticketCategoryForSubject(data.subject),
            message: data.message,
            status: ContactStatus.NEW,
            priority: data.priority,
            userId,
            leadId,
            // Keep the opening locale as a regional hint for later replies.
            locale: localeForTicketMessages(
              [data.message],
              locale,
              accountLocale,
            ),
            page,
            createdAt: new Date(),
            updatedAt: new Date(),
            lastActivityAt: new Date(),
          })
          .returning();
        if (created) {
          await tx
            .insert(contactTicketMessages)
            .values(
              SupportTicketRepository.openingMessage(created, userId ?? null),
            );
          if (attachment && attachmentId) {
            await tx.insert(contactThreadAttachments).values({
              ...attachment,
              id: attachmentId,
              contactId: created.id,
            });
          }
        }
        return created;
      });
      // … ticket notifications and response
    } catch (error) {
      // … return a database failure response
    }
  }
}`;

export const CONTACT_ROUTE = `// src/contact/route.ts (imports omitted)
export const { POST, tools } = endpointsHandler({
  endpoint: contactEndpoints,
  [Methods.POST]: {
    handler: ({
      data,
      user,
      locale,
      logger,
      t,
      request,
      toolExecutionContext,
    }) =>
      ContactRepository.submitContactForm(
        data,
        user,
        locale,
        logger,
        t,
        request,
        toolExecutionContext,
      ),
    requestDefaults: (ctx, { requestData }) =>
      ContactRepository.getRequestDefaults(ctx, requestData),
  },
});`;

export const CONTACT_WIDGET = `// src/contact/widget.tsx (excerpts)
export function ContactFormWidget({
  field,
  embedded = false,
  incognitoExport,
}: ContactFormWidgetProps): React.JSX.Element {
  const children = field.children;
  const data = useWidgetValue<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  const form = useWidgetForm<typeof definition.POST>();
  const onSubmit = useWidgetOnSubmit();
  const platform = useWidgetPlatform();
  const isGuest = useWidgetUser().isPublic;
  const isCli = platform === Platform.CLI || platform === Platform.MCP;
  // … form state and success response

  // CLI form: no header (outer frame has it), tight spacing
  if (isCli) {
    return (
      <Div className="flex flex-col gap-2">
        <FormAlertWidget field={{}} />
        <TextFieldWidget fieldName="name" field={children.name} />
        {/* … remaining fields */}
      </Div>
    );
  }

  // … web form header
      <FormAlertWidget field={{}} />

      <TextFieldWidget fieldName="name" field={children.name} />
      {isGuest && (
        <Div ref={emailFieldRef}>
          <EmailFieldWidget fieldName="email" field={children.email} />
        </Div>
      )}
      <SelectFieldWidget fieldName="subject" field={children.subject} />
      <SelectFieldWidget fieldName="priority" field={children.priority} />
      <TextareaFieldWidget fieldName="message" field={children.message} />
  // … attachment options and submit controls
}`;

const sampleContact = {
  name: "Ada Lovelace",
  message: "Can we self-host this for a team of 40?",
};

const sampleContactName = JSON.stringify(sampleContact.name);
const sampleContactMessage = JSON.stringify(sampleContact.message);

/** Real CLI help (trimmed) followed by a request using the same sample as MCP and AI. */
export const SURFACE_CLI = `$ vibe contact-form --help
contact-form
Something isn't working, or you just want to talk to a real person. Tell our support team what happened.

Category  messenger
Method    POST
Confirm   Yes - requires confirmation
Call as   vibe contact-form

Parameters
  * name      string - Full name of the person submitting the contact form.
    email     string - Add an email address if you'd like a reply.
    subject   string - Category of the inquiry - used to route the message to the correct team.
  * message   string - Full text of the inquiry.
    priority  low|medium|high|urgent - Urgency level for the inquiry.
    ...       (4 thread fields trimmed)

Examples
  vibe contact-form --name=${sampleContactName} --message=${sampleContactMessage}`;

/** What `bun i` writes to .mcp.json (Claude Code), shape from mcp.template.json. */
export const SURFACE_MCP = `{
  "mcpServers": {
    "atlas": {
      "command": "bun",
      "args": [
        "--preload",
        "<repo>/src/vibe/platforms/cli/runtime/env-preload.ts",
        "<repo>/src/vibe/platforms/cli/vibe-runtime.ts",
        "mcp"
      ],
      "env": { "PROJECT_ROOT": "<repo>" }
    }
  }
}`;

/** The MCP tools/call an agent sends: endpoints run through `execute-tool`. */
export const SURFACE_MCP_CALL = `{
  "jsonrpc": "2.0",
  "id": 1,
  "method": "tools/call",
  "params": {
    "name": "execute-tool",
    "arguments": {
      "toolName": "contact-form",
      "input": {
        "name": ${sampleContactName},
        "message": ${sampleContactMessage}
      }
    }
  }
}`;

export const SURFACE_AI = `// Same definition, offered to the model as a tool.
// Schema and description come from the fields.

user:  "Send this to support: ${sampleContact.message}"
model: contact-form({
  name: ${sampleContactName},
  message: ${sampleContactMessage},
})
confirmation: user approves
example response:
  success: ${JSON.stringify(contactEnglish.response.success)}`;

export const SURFACE_CRON = `// src/credits/expire/task.ts (imports omitted)
const creditExpirationTask = createCronTask(
  creditExpirationTaskDefinition.POST,
  tools.POST,
  {
    id: "credits-expire",
    name: "expire.post.title",
    description: "expire.task.description",
    schedule: CRON_SCHEDULE_HELPERS.dailyAt(0, 8),
    category: TaskCategory.MAINTENANCE,
    enabled: true,
    hidden: true,
    priority: CronTaskPriority.MEDIUM,
    timeout: TASK_TIMEOUTS.SHORT,
    taskInput: undefined,
  },
);`;

export const FEATURE_TREE = `src/contact/          (trimmed)
├── definition.ts   # fields, Zod, roles, errors
├── repository.ts   # logic, returns success/fail
├── route.ts        # definition -> repository
├── widget.tsx      # UI for every surface
├── email.tsx       # confirmation emails
├── db.ts           # Drizzle table
├── i18n/           # one folder per locale
└── ...             # enums, SMS, tests`;

/** The same tree with short comments, for phone widths (~38 columns). */
export const FEATURE_TREE_NARROW = `src/contact/     (trimmed)
├── definition.ts  # fields, roles
├── repository.ts  # logic
├── route.ts       # wiring
├── widget.tsx     # UI
├── email.tsx      # emails
├── db.ts          # Drizzle table
├── i18n/          # per locale
└── ...            # enums, tests`;

export const SURFACE_ADD = `mkdir -p src/my-feature
# add definition.ts, repository.ts, route.ts (steps 1 and 3)

# register it on every surface, then check it
vibe gen
vibe check src/my-feature

# live in the CLI
vibe my-feature --help`;

const CONTACT_NAME_VALIDATOR = `name: requestField(scopedTranslation, {
  schema: z.string().min(2),`;

const CONTACT_NAME_LABEL = '  label: "form.fields.name.label",';

export const HERO_FIELD_PREVIEW = `${CONTACT_NAME_VALIDATOR}
${CONTACT_NAME_LABEL}
  // …
}),`;

export const HERO_DEFINITION = `${CONTACT_NAME_VALIDATOR}
  type: WidgetType.FORM_FIELD,
  fieldType: FieldDataType.TEXT,
${CONTACT_NAME_LABEL}
  description: "form.fields.name.description",
  placeholder: "form.fields.name.placeholder",
  columns: 12,
}),`;

/** Real surface inputs and invocations for the hero fan-out. */
export const HERO_SURFACE_CALLS = {
  cli: `--name=${sampleContactName}`,
  mcp: "toolName: contact-form",
  ai: "contact-form({ … })",
  cron: "createCronTask(…)",
} as const;

/** The command under the hero file. */
export const HERO_GEN_COMMAND = `$ vibe gen`;
