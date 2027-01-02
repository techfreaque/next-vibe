/**
 * The counter accepts fixed names for completed operational outcomes.
 * Per-request details stay in the local diagnostic log.
 */
export const OperationalOutcome = {
  CHUNK_RELOAD: "[chunk] Page started after reload",
  CHUNK_LATER_NAVIGATION: "[chunk] Page started on a later navigation",
  CHUNK_ABORTED_ON_PAGEHIDE: "[chunk] Load aborted during page unload",
  CHUNK_ABORTED_BY_PAGE_NAVIGATION:
    "[chunk] Load cancelled by the page's own navigation away",
  CHUNK_RETRY_RECOVERED: "[chunk] Load recovered on retry",
  // webpack's 120 s chunk timer fired while both page clocks read under
  // 120 s: only a headless renderer that fast-forwards virtual time does that
  // (prod: Azure-hosted Chrome 155 on /story, no reload helps it).
  CHUNK_VIRTUAL_CLOCK_TIMEOUT:
    "[chunk] Loader timer fired early under a headless virtual clock",
  // The chunk failed while the tab was in the background and the tab was
  // left (closed, discarded, restored later) without being shown again.
  CHUNK_LEFT_UNSEEN: "[chunk] Load failed in a background tab left unseen",
  EXTENSION_EXCEPTION: "[browser] Extension-only exception observed",
  BRAVE_WALLET_EXCEPTION: "[browser] Brave Wallet injection exception observed",
  IOS_BRAVE_OPAQUE_SCRIPT_ERROR:
    "[browser] iOS Brave opaque injected script error observed",
  IOS_OPERA_OPAQUE_SCRIPT_ERROR:
    "[browser] iOS Opera opaque injected script error observed",
  WEBVIEW_BRIDGE_EXCEPTION: "[browser] Host WebView bridge exception observed",
  // A snippet evaluated by a browser add-on or security product that names a
  // helper global it never defined (prod XVuPmYamAF5O_bcH: LIDNotifyId).
  INJECTED_SNIPPET_EXCEPTION:
    "[browser] Injected evaluated snippet exception observed",
  TRANSLATOR_RECURSION_EXCEPTION:
    "[browser] Page translator recursion overflow observed",
  TRANSLATED_HYDRATION_MISMATCH:
    "[browser] Hydration text mismatch on a browser-translated page",
  EXTENSION_HYDRATION_MISMATCH:
    "[browser] Hydration mismatch on a page an extension had changed",
  TRANSLATOR_SCRIPT_REJECTION:
    "[browser] Page translator script rejected a promise",
  RESIZE_OBSERVER_SETTLED:
    "[browser] ResizeObserver deferred delivery settled within two frames",
  NEXT_REDIRECT_FLIGHT_ERROR:
    "[browser] Next.js streamed redirect control-flow error observed",
  DOM_ADJUSTED: "[dom-guard] Foreign DOM mutation repaired",
  // React removed a node the browser translator had already taken out on a
  // page that translator rewrote; any leftover there is the translator's text.
  DOM_TRANSLATOR_DETACHED: "[dom-guard] Translator already removed the node",
  MARKDOWN_IMAGE_FALLBACK: "[Markdown] External image fallback rendered",
  IMAGE_RETRY_RECOVERED: "[browser] Image decoded after retry",
  EXTERNAL_IMAGE_PREVIEW_FALLBACK:
    "[Studio] External reference image preview fallback rendered",
  CRAWLER_IMAGE_SKIPPED: "[browser] Automated crawler skipped image fetch",
  // Counted by the server only: the browser cannot see its own network.
  AUTOMATED_CLIENT_GATEWAY_FAILURE:
    "[browser] Gateway of an automated client refused an app file",
  FOREIGN_SCRIPT_LOAD_FAILED:
    "[browser] Foreign cross-origin script failed to load",
  // Google Translate inserted its own stylesheet into <head> and it did not
  // load: the translator's file, not one the app references.
  TRANSLATOR_STYLESHEET_LOAD_FAILED:
    "[browser] Google Translate stylesheet failed to load",
  // The logo inside Google Translate's injected tooltip did not load.
  TRANSLATOR_IMAGE_LOAD_FAILED:
    "[browser] Google Translate tooltip logo failed to load",
  // play() refused a streamed TTS chunk (autoplay policy: the tap that unlocked
  // playback expired before the answer arrived). The chunk and the rest of the
  // queue wait, and a tap-to-play control resumes them.
  TTS_AUTOPLAY_BLOCKED:
    "[TTS-PLAY] Autoplay blocked by the browser, tap-to-play offered",
  // A player with the browser's own controls was stopped before it began.
  MEDIA_START_CANCELLED: "[media] Player stopped before playback began",
  LOCAL_MEDIA_FORMAT_UNSUPPORTED:
    "[media] Local file codec unsupported by the browser, file row shown",
  // A script on the page sent out `error` events of its own. The browser did
  // not report any failed load: its events are trusted, a script's never are.
  SCRIPT_MADE_LOAD_ERROR:
    "[browser] A script fired load error events the browser never reported",
  FOREIGN_SOURCELESS_IMAGE:
    "[browser] Injected image without a source failed to load",
  FOREIGN_SOURCELESS_MEDIA:
    "[browser] Injected media element without a source failed to load",
  CONTENT_FILTER_BUBBLE_SHOWN:
    "[chat] Provider content-filter refusal rendered",
  CONTEXT_REFUSAL_BUBBLE_SHOWN:
    "[chat] Context-window refusal rendered with model suggestions",
  SERVER_LOGGED_STREAM_ERROR_BUBBLE_SHOWN:
    "[chat] Stream error the server logged rendered to the user",
  WS_TRANSPORT_RESTORED: "[WS Client] Transport reopened after an outage",
  WS_REPLAY_RESTORED: "[WS Client] Subscriptions recovered after reconnect",
  // Counted by the hub (realtime/server/connection-health.ts).
  WS_OPENED: "[WS] Live connections opened by pages",
  WS_CUT_TOGETHER:
    "[WS] Live connections of several visitors cut in the same second",
  WS_LEGACY_PRESENCE_ACK_SENT:
    "[WS] Current presence cursor sent to a legacy subscriber",
  // A streamed delta named an item the cached list does not hold: appending
  // it would drop the text for good (and a lost opening <think> once showed a
  // model's reasoning as its answer), so the list is read again.
  WS_DELTA_FOR_UNKNOWN_ITEM:
    "[WS Client] Delta for an uncached item read again",
  WS_CLOSED_ON_UNLOAD: "[WS Client] Socket closed on page unload",
  WS_LOGIN_ENDED:
    "[WS Client] Socket closed with the login, page left before the next one",
  WS_SESSION_COOKIES_CLEARED:
    "[WS Client] Reconnect paused after session cookies were cleared",
  WS_BACKGROUND_OUTAGE_HELD:
    "[WS Client] Background outage held until the tab returns",
  WS_POST_WAKE_OUTAGE_HELD:
    "[WS Client] Outage after a device wake held: the device slept again",
  // The transport reopened inside the post-wake confirm window the deadline
  // check had started (client.ts holdPostWakeOutage): the outage did not
  // persist past the wake.
  WS_RECOVERED_DURING_WAKE_CONFIRM:
    "[WS Client] Transport reopened inside the post-wake confirm window",
  WS_BACKGROUND_OUTAGE_LEFT_UNSEEN:
    "[WS Client] Page left during a background outage the browser held",
  WS_BACKGROUND_OUTAGE_RECOVERED_UNSEEN:
    "[WS Client] Background outage recovered before the tab returned",
  WS_OUTAGE_VISITOR_NETWORK_DOWN:
    "[WS Client] Connection stayed down while the visitor's network was down",
  WEB_STORAGE_DISABLED_BY_HOST_APP:
    "[storage] Host app WebView has no Web Storage, page uses in-memory storage",
  WS_HANDSHAKE_ALTERED_BY_NETWORK:
    "[WS Client] Handshakes refused because a proxy on the visitor's path altered them",
  WS_EVENT_STREAM_FALLBACK:
    "[WS Client] WebSocket handshakes never opened, live events moved to the HTTP event stream",
  WS_EVENT_STREAM_UPGRADED:
    "[WS Client] WebSocket opened again, live events moved back from the HTTP event stream",
  WS_IDLE_REAPED: "[WS] Reaped an idle browser socket after previous pongs",
  WS_CONNECTOR_IDLE_REAPED:
    "[WS] Reaped a peer connector socket after previous pongs",
  WS_LEADLESS_PAGE_UPGRADE_REFUSED:
    "[WS] Upgrade from a page rendered without a guest lead refused until its first API call",
  WS_ABANDONED_HANDSHAKE_REAPED:
    "[WS] Reaped an abandoned browser handshake before first frame",
  WS_UPGRADE_CLIENT_ABORTED:
    "[WS] Browser closed the handshake before the upgrade completed",
  WS_UPGRADE_HEADERS_STRIPPED:
    "[WS] /ws reached as a plain GET: a proxy dropped the Upgrade headers",
  WS_MALFORMED_HANDSHAKE_KEY:
    "[WS] Handshake without a valid 24-character key refused",
  WS_CRAWLER_PAGE_UPGRADE_REFUSED:
    "[WS] Upgrade from a crawler page served without a guest lead refused",
  WS_FOREIGN_UPGRADE_REFUSED:
    "[WS] Upgrade without credentials refused, no page of ours opened it",
  WS_STALE_GUEST_PAGE_REFRESHED:
    "[WS] Stale guest page denied its old lead channel and told to reload identity",
  WS_SIGNED_IN_GUEST_PAGE_REFRESHED:
    "[WS] Guest page whose browser signed in denied its lead channel and told to reload identity",
  WS_SWITCHED_ACCOUNT_PAGE_REFRESHED:
    "[WS] Page rendered for another account denied its channel and told to reload identity",
  WS_PUBLIC_RULES_CONSENT_REQUIRED:
    "[WS] Public folder replay denied until public rules are accepted and page told to reload",
  WS_EVENT_STREAM_POST_ABORTED:
    "[WS] Event stream frame post aborted by client before body completed",
  SERVER_ACTION_REFUSED:
    "[Proxy] Next-Action request refused before the renderer",
  ATTACHMENT_LOGIN_REDIRECT: "Attachment document redirected to sign in",
  DELETED_THREAD_ATTACHMENT_NAVIGATED:
    "Deleted thread attachment navigation returned not found",
  CORTEX_LOGIN_REDIRECT: "Cortex download redirected to sign in",
  CORTEX_DELETE_ALREADY_DELETED:
    "Cortex delete of an already deleted path answered as done",
  // The store (server or this browser's incognito storage) no longer held
  // the message the user deleted: a double tap, another tab, or a reply
  // placeholder the run never stored. The local row is removed, so the
  // thread matches the store.
  CHAT_DELETE_ALREADY_GONE:
    "Chat delete of a message the store no longer held removed it locally",
  CORTEX_SKILL_FILE_WITHOUT_SKILL:
    "Cortex write of a skill file with no such skill answered not found",
  CORTEX_WRITE_UNWRITABLE_PATH_REFUSED:
    "Cortex write outside writable roots answered with writable prefixes",
  CORTEX_READ_DIRECTORY_REFUSED:
    "Cortex read of a folder answered with the tool that lists it",
  EDGE_CLIENT_LEFT_AFTER_APP_COMPLETED:
    "[Edge] Client left while the response was being written, after the app had finished producing it",
  MISSING_THREAD_ATTACHMENT_NAVIGATED:
    "Attachment its thread does not hold opened by hand, answered with the 404 page",
  EXPIRED_ATTACHMENT_LINK_OPENED:
    "Expired file link opened as a page, answered with the expired-link page",
  DELETED_THREAD_MEDIA_LOAD_REFUSED:
    "App media of a deleted thread's file answered not found",
  SIGNED_OUT_ACCOUNT_FILE_REFUSED:
    "File of an incognito chat refused to the visitor who had signed out of its account",
  STUDIO_REFERENCE_OF_ACCOUNT_REFUSED:
    "Picture of an account named by a Studio link refused to a guest, the page says so",
  FOREIGN_FILE_ADDRESS_OPENED:
    "Another visitor's chat file asked for by address, not by a page",
  FOREIGN_FILE_LINK_IN_HISTORY:
    "Link to another visitor's chat file typed into a chat, not handed to the model",
  UNSTORED_FILE_LINK_IN_HISTORY:
    "Link in a chat's text to a file that was never stored, left as text",
  REFUSED_FILES_NOT_SIGNED:
    "Files of a deleted chat or another account refused a signed link, the page shows them as unavailable",
  INCOGNITO_DELETED_FILES_DROPPED:
    "[Setup] Deleted files dropped from incognito history",
  INCOGNITO_EXPIRED_IMAGE_LOAD_REFUSED:
    "App image of an expired incognito thread's file answered not found",
  IN_PROCESS_UNKNOWN_CHAT_FILE_REFUSED:
    "In-process tool lookup for an unknown file in a healthy caller-owned namespace refused with stored paths",
  ACCOUNT_SWITCHED_CHAT_FILE_REFUSED:
    "In-process tool call in a browser-kept chat refused a file of the account that held it before a sign-in switched the browser to another one",
  CHAT_MESSAGE_DELETE_REPEATED:
    "[Chat] Repeat delete of a message this node had just deleted answered not found",
  REFUSED_SEND_DELETED:
    "[Chat] A message whose send was refused was deleted from the sender's page",
  MESSAGE_DELETE_DURING_REPLY:
    "[Chat] Delete of a message the running reply has not written yet refused",
  PRIVATE_THREAD_OTHER_ACCOUNT_REFUSED:
    "[Chat] Private or shared thread read without its owner's session refused",
  AI_STREAM_UNKNOWN_SKILL_DEFAULTED:
    "[Setup] API caller named an unknown skill, ran with the default skill",
  CORTEX_MISSING_DOWNLOAD_NAVIGATED:
    "Cortex download opened by hand for a missing file listed its folder",
  EXTERNAL_FETCHER_ATTACHMENT_REFUSED:
    "External fetcher thread attachment read refused",
  REMOTE_PEER_LOCAL_THREAD_DROPPED:
    "[RouteExecute] Remote peer named its own local thread; context dropped",
  CREDENTIALLESS_CREDITS_READ:
    "API credits read refused before identity bootstrap",
  CREDENTIALLESS_SCRIPT_READ:
    "API read from an HTTP library without credentials refused",
  CREDENTIALLESS_HTTP_TOOL_REQUEST:
    "API request from an HTTP tool without credentials refused",
  CREDENTIALLESS_SCRIPT_WRITE:
    "API write from a non-browser client without credentials refused",
  API_ADDRESS_OPENED_WITHOUT_IDENTITY:
    "API address opened in a browser tab without credentials refused",
  UNVERIFIED_SESSION_SCRIPT_READ:
    "API read from a script replaying a session cookie that does not verify refused",
  API_SESSION_COOKIES_CLEARED:
    "API read from the app after the browser cleared its cookies refused",
  RUN_CODE_SCRIPT_EXCEPTION: "A run_code script ended with its own exception",
  // Counted per source and result: a source that is always left behind is
  // broken, although every search still gets an answer from the others.
  SEARCH_SOURCE_ASKED: "A web search with two sources asked a source",
  GUEST_IDENTITY_RENEWED:
    "A guest page whose cookies were gone got a new identity and repeated its call",
  GUEST_COOKIES_NOT_SENT:
    "A guest page asked for a new identity, but its browser sends no cookies",
  WS_UPGRADE_SESSION_COOKIES_CLEARED:
    "[WS] Upgrade from the app after the browser cleared its cookies refused",
  VERIFIED_CRAWLER_API_READ: "API read from a verified search crawler refused",
  DECLARED_CRAWLER_API_READ:
    "API read from a self-declared crawler page refused",
  PUBLIC_MODEL_CRAWL_WITHOUT_LEAD:
    "Public model crawl served without provisioning a guest lead",
  PUBLIC_DOCUMENT_WITHOUT_LEAD_UNSOLICITED_HINTS:
    "Public page served without a guest lead to a client sending unsolicited client hints",
  PUBLIC_DOCUMENT_WITHOUT_LEAD_CONGESTED:
    "Public page served without a guest lead while the lead pool is congested",
  UNREGISTERED_PROBE_READ: "API probe target returned not found",
  UNSUPPORTED_METHOD_PROBE: "API probe used a method its route does not serve",
  BROWSER_IMPERSONATING_SCRIPT_REJECTED:
    "API request from a script posing as a browser rejected",
  FOREIGN_DOCUMENT_SCRIPT_REJECTED:
    "API request from a script in a browser document that is not ours rejected",
  HTTP_TOOL_REQUEST_REJECTED:
    "API request from an HTTP tool like curl rejected",
  SECRET_FILE_PROBE_REJECTED:
    "API request from a scanner looking for secret files rejected",
  API_KEY_EMPTY_BODY_REJECTED:
    "API key request with an empty JSON body rejected",
  SCRIPT_REFUSAL_RATE_LIMITED:
    "API rate limited a script after repeated refusals",
  UNREGISTERED_THREAD_FILES_LIST: "Thread attachment list returned not found",
  UNREGISTERED_CREDITS_HISTORY_READ:
    "Unregistered credits history read returned not found",
  SIGNUP_REMINDER_DEFERRED: "Signup reminder deferred to a later run",
  SIGNUP_CHALLENGE_RESUMED: "Signup reopened an active confirmation challenge",
  SIGNUP_REFERRAL_REFUSED: "Signup form refused a referral code",
  SIGNUP_ADDRESS_REFUSED: "Signup form refused an email address",
  SIGNUP_REPEAT_ACCOUNT_RATE_LIMITED:
    "Signup hourly budget refused another account after one was confirmed",
  SIGNUP_CODE_MISMATCH: "Signup confirmation refused a mismatched code",
  SIGNUP_CODE_ALREADY_CONFIRMED:
    "Signup confirmation code submitted after the signup was confirmed",
  SIGNUP_LINK_ALREADY_CONFIRMED:
    "Signup confirmation link reused after the signup was confirmed",
  SYSTEM_MAILBOX_HOURLY_CAP_WAITING:
    "System mailbox mail waits for room under the hourly limit",
  // One recipient's mailbox refused a mail (no such mailbox, mailbox full):
  // the address is suppressed for automated mail and the sender's own
  // standing is untouched. Sender-policy blocks (S3150, 5.7.x) never land
  // here, they stay errors; a bounce spike is the leads graph's
  // eval_bounce_spike, not one row per recipient.
  RECIPIENT_DELIVERY_SUPPRESSED:
    "Automated mail suppressed after the recipient's mailbox refused it",
  LIFECYCLE_RECIPIENT_BOUNCED:
    "Lifecycle mail bounced at the recipient's mailbox",
  // A signup step whose time had passed (the next step's due time came)
  // was skipped, so the account gets the step that fits its age now.
  // The destination group's next send slot was too far away (send-pace.ts):
  // nothing was sent. App mail then waits by itself (MAIL_WAITS), bulk mail
  // for its caller's next run.
  MAIL_SEND_PACED: "Mail held back by the destination group's send pace",
  // Newsletters, journey and campaign mails wait while app mail needs the
  // login's hourly limit or the mail server asked for a rest (send-budget.ts).
  MAIL_BULK_HELD: "Bulk mail waits for the mail login's hourly budget",
  MAIL_WAITS: "App mail waits and is sent by itself",
  MAIL_REPLACED: "Waiting mail dropped for a newer one",
  LIFECYCLE_STALE_STEPS_SKIPPED:
    "Lifecycle skipped signup steps that were no longer timely",
  SIGNUP_PENDING_UNAVAILABLE:
    "Signup confirmation status poll hit an unavailable pending signup",
  LOGIN_CREDENTIALS_REFUSED: "Login form refused invalid credentials",
  LOGIN_ACCOUNT_SUSPENDED_REFUSED:
    "Login form refused a suspended or deactivated account",
  LOGIN_ACCOUNT_LOCKED_REFUSED:
    "Login form refused a sign-in during the failed-attempt lockout",
  TWO_FACTOR_CREDENTIAL_REFUSED:
    "Two-factor form refused an invalid verification code or password",
  PASSWORD_UPDATE_CREDENTIAL_REFUSED:
    "Password settings form refused an invalid current password or mismatched confirmation",
  PASSWORD_RESET_MISMATCH: "Password reset form refused mismatched passwords",
  PASSWORD_RESET_EMAIL_MISMATCH:
    "Password reset form refused an email that does not match the reset link",
  PASSWORD_RESET_LINK_INVALID:
    "Password reset link opened after it was used, replaced or expired",
  SIGNUP_LINK_EXPIRED: "Signup confirmation link opened after it expired",
  SIGNUP_CODE_EXPIRED: "Signup confirmation code submitted after it expired",
  SIGNUP_LINK_STALE:
    "Signup confirmation link of a replaced or removed challenge opened",
  SIGNUP_SEND_RATE_LIMITED:
    "Signup confirmation resend refused by its hourly limit",
  REFERRAL_LINK_CODE_REFUSED:
    "Referral link form refused a code that is not one of the caller's",
  // Supplier evidence refused with the one check that failed (reason in the
  // local log); the caller corrects that field (prod 4e015e7f).
  SUPPLIER_EVIDENCE_REFUSED:
    "Supplier evidence refused with the failed check named",
  // Mailbox receipt approval met a bill state it cannot change (reason in
  // the local log); the answer names that state (prod b756d1d4).
  MAIL_BILL_APPROVE_CONFLICT:
    "Mailbox receipt approval refused with the conflicting bill state named",
  CHAT_IMPORT_NOTHING_FOUND:
    "Chat import found no ChatGPT or Claude conversations in the upload",
  CHAT_RUN_PARENT_DELETED:
    "AI run re-attached its next message after a message it wrote was deleted mid-run",
  CHAT_DELETED_DURING_RUN_WRITE:
    "AI run stopped writing because its chat was deleted",
  CHAT_MESSAGE_DELETED_DURING_RUN:
    "Message deleted while an AI run streamed in its thread",
  MODEL_DENIED_TOOL_REFUSED:
    "[RouteExecute] Model asked for a tool the user's settings deny",
  MODEL_UNKNOWN_INSTANCE_REFUSED:
    "[RouteExecute] Model named an instance the user never connected",
  MODEL_UNKNOWN_REMOTE_TOOL_REFUSED:
    "[RouteExecute] Model named a tool not listed in the peer's capability snapshot",
  REMOTE_WAIT_CALLER_CANCELLED:
    "[RouteExecute] Remote wait ended because its caller stopped",
  // The peer is reached only through the socket it holds to this hub and no
  // such socket is open: the call is refused before it is sent.
  REMOTE_PEER_OFFLINE_REFUSED:
    "[RouteExecute] Peer instance offline, call refused before dispatch",
  CSRF_GOOGLE_PROXY_REJECTED:
    "[CSRF] Mutating request relayed by a Google user-triggered proxy rejected",
  PRIVATE_SKILL_OTHER_ACCOUNT_REFUSED:
    "[Skills] Private skill of another account refused",
  INVALID_SKILL_LANDING_LINK: "Public skill landing rejected a null link",
  REDIS_PUBLISHER_READY: "[PubSub] Redis publisher transport reconnected",
  REDIS_SUBSCRIBER_READY: "[PubSub] Redis subscriber transport reconnected",
  PDF_IMAGE_TOOL_REJECTED: "[AI Media] PDF sent to an image tool",
  UNSUPPORTED_IMAGE_FORMAT_REJECTED:
    "[AI Media] Image format no vision model can decode",
  UNPLAYABLE_VIDEO_REJECTED: "[AI Media] Video without a playable picture",
  // Every video model refused or failed; image vision models described the
  // clip from still frames (describe_video last resort).
  // The answer was written with only read-only housekeeping calls (rename,
  // tool-help) and the step after them closed empty: the turn is complete.
  EMPTY_CLOSE_AFTER_HOUSEKEEPING:
    "[AI Stream] Empty close after housekeeping tools that rode the written answer",
  VIDEO_DESCRIBED_FROM_FRAMES:
    "[AI Media] Video described from still frames after the video models refused",
  REMOTE_IMAGE_MISSING: "[AI Media] Direct image link returned 404",
  WEB_PAGE_GIVEN_AS_IMAGE:
    "[AI Media] Image link leads to a web page, the answer asks for the file",
  REMOTE_IMAGE_HOST_UNKNOWN: "[AI Media] Direct image link host does not exist",
  // The media link redirected to a sign-in page: the file is not public.
  REMOTE_MEDIA_SIGN_IN_REQUIRED:
    "[AI Media] Media link leads to a sign-in page (file not shared publicly)",
  // A foreign media host refused our direct fetch with a bot challenge or
  // CDN hotlink block (e.g. HTTP 471 HTML): no retry or header change loads
  // it, so the caller is asked for an upload or another source.
  REMOTE_MEDIA_ACCESS_BLOCKED:
    "[AI Media] Foreign media host blocked direct fetch",
  // A generation reference link that delivered no media of its kind (web
  // page, 403/404, timeout, refused address): refused before the provider
  // call, no charge.
  REFERENCE_LINK_NOT_MEDIA:
    "[AI Media] Reference link is not a downloadable media file, refused before dispatch",
  // A reference image outside a route's documented limits (shape, side,
  // pixel count): served by the model's next route that accepts it, or
  // refused before the provider call with no charge (servedBy null).
  REFERENCE_IMAGE_OUT_OF_LIMITS:
    "[AI Media] Reference image outside the route's documented limits, checked before dispatch",
  REDIRECTED_IMAGE_MISSING:
    "[AI Media] App page image link redirected to a 404",
  VENICE_IMAGE_PROMPT_REFUSED:
    "[Venice Images] Prompt rejected by provider policy",
  VENICE_EDIT_WEB_PAGE_REFERENCE:
    "[Venice Images] Edit refused a web page link before dispatch",
  CONCURRENT_CHAT_CREDIT_HOLD:
    "[AI Stream] Pool credits reserved by active replies",
  // A vision/STT bridge needs credits that fresh holds of the user's other
  // running replies reserve: refused before dispatch, like the chat request.
  CONCURRENT_BRIDGE_CREDIT_HOLD:
    "[GapFill] Bridge credits reserved by active replies",
  MODEL_TOOL_VALIDATION_DELIVERED:
    "[AI Stream] Model received tool argument validation result",
  TOOL_OUT_OF_CREDITS_REFUSED:
    "[AI Tool] Refused for insufficient credits before dispatch",
  TOOL_CONSENT_REFUSED:
    "[AI Tool] Refused until user confirms required consent",
  MODEL_TOOL_CREDIT_REFUSAL_DELIVERED:
    "[AI Stream] Model received a tool credit refusal",
  MODEL_TOOL_VALIDATION_SENT_USER_ENDED:
    "[AI Stream] Tool refusal sent to the model; the user ended the turn",
  MODEL_TOOL_VALIDATION_TURN_STOPPED:
    "[AI Stream] Tool refusal stored; the turn stopped at a user-visible limit",
  ENDPOINT_CREDIT_REFUSED: "Insufficient credits for endpoint",
  AI_STEADY_LONG_GENERATION:
    "[AI Stream] Long provider generation streamed at a steady rate",
  AI_TEXT_REPLY_ENDED_BY_DONE:
    "[AI Stream] Text reply ended by [DONE] without a finish reason",
  PROVIDER_ATTEMPT_RECOVERED_ON_RETRY:
    "[AI Stream] Provider attempt failed and the SDK retry succeeded",
  REMOTE_WAIT_UPGRADED_TO_WAKE_UP:
    "[RouteExecute] Remote inline wait ended, the parked thread resumes on the result",
  // Our own media whose file went with a deleted thread: the file answered
  // 404 and its component shows the "media unavailable" placeholder.
  UNAVAILABLE_MEDIA_PLACEHOLDER_SHOWN:
    "[media] Unavailable media placeholder shown for a deleted file",
  CHAT_ATTACHMENT_FILE_GONE:
    "[chat] Attachment file was gone before it could be read",
  // pdf.js rebuilt the xref and the file holds no document catalog anywhere:
  // a broken upload, the model tells the user it could not be read.
  PDF_WITHOUT_DOCUMENT_ROOT:
    "[DocumentExtractor] PDF upload has no document root to read",
  // The PDF is encrypted and the sender gave no password (pdf.js
  // PasswordException): nobody can read it, the model tells the user to send
  // an unprotected copy.
  PDF_PASSWORD_PROTECTED:
    "[DocumentExtractor] PDF upload is password protected",
  // DOCX is an OOXML ZIP archive. An upload without a ZIP End of Central
  // Directory record (renamed .doc/OLE, RTF/plain text, or truncated file)
  // cannot be read as a Word file; the model tells the user it could not be read.
  // Binary data under a text name (.txt on a program). The model tells the
  // person that the file has no text.
  UPLOAD_TEXT_IS_BINARY:
    "Uploaded text file holds binary data, nothing to search",
  DOCX_WITHOUT_ZIP_CONTAINER:
    "[DocumentExtractor] DOCX upload has no ZIP container to read",
  // The workbook is encrypted and the sender gave no password: the model tells
  // the user to remove the password and upload it again.
  XLSX_PASSWORD_PROTECTED:
    "[DocumentExtractor] XLSX upload is password protected",
  OPENUNCENSORED_FAILED_STREAM_ESTIMATE:
    "[OpenUncensored] Stream the provider ended with an error billed from estimated usage",
  OPENUNCENSORED_FAILED_STEP_ESTIMATE:
    "[AI Stream] OpenUncensored step ended by a provider error billed from estimated usage",
  // No output cap (Max 2026-12-11): a reply that costs more than the wallet
  // holds is billed to 0 and the rest is this counted shortfall, not an error.
  MODEL_CHARGE_OVER_BALANCE:
    "[AI Stream] Model charge exceeded the balance, wallet billed to 0",
  UPSTREAM_COST_FROM_REPORTED_USAGE:
    "[AI Stream] Step billed from provider-reported tokens at listed rates",
  // The API caller disconnected, we stopped the upstream request, and its
  // usage frame (sent after the last token) never came: the step is billed
  // from the streamed tokens at listed rates. Nothing deviated.
  CLIENT_LEFT_STEP_BILLED_FROM_ESTIMATE:
    "[AI Stream] Caller left before the provider's usage frame, step billed at listed rates",
  ROUTE_FAILOVER_STEP_BILLED_ON_WIRE:
    "[AI Stream] Step served by the failover route, billed from its own charge row",
  HEADLESS_CONTENT_FILTER: "Headless run ended with a provider content refusal",
  HEADLESS_PROVIDER_FAILURE:
    "Headless run returned the recorded provider failure before producing output",
  // The prompt does not fit the chosen model and the refusal named models
  // that can read all of it (nothing sent, nothing charged). The log line
  // carries tokens needed, the window and the suggested models. No model
  // fitting at all stays the warning row (a product gap).
  CONTEXT_WINDOW_REFUSED_WITH_SUGGESTIONS:
    "[AI Stream] Prompt over the model's context window refused before the provider call, larger models suggested",
  UNBILLED_CONTENT_FILTER_REFUSAL:
    "[AI Stream] Provider refused the turn before any output or usage",
  PROVIDER_CONTENT_POLICY_REFUSAL:
    "Provider refused a request under its content policy",
  // 403 restricted_jurisdiction before any output: the route failover row
  // ("[Route failover] Provider refused our region on route") is the error.
  PROVIDER_REGION_REFUSAL:
    "Provider refused a request for our region, sent to the route failover",
  HEADLESS_USER_CANCELLED: "Headless run stopped before producing output",
  HEADLESS_SUPERSEDED:
    "Headless run replaced by a newer run of its thread before producing output",
  VISION_DESCRIPTION_USER_CANCELLED: "Vision description stopped by user",
  MEDIA_USER_CANCELLED: "[MediaGen] Generation stopped by user",
  VENICE_BLACK_IMAGE_REFUSED:
    "[Venice Images] Black image blocked by provider policy",
  VENICE_SOUND_EFFECT_POLICY_REFUSED:
    "[SoundFX] Venice refused generation under its content policy",
  OPENROUTER_VIDEO_POLICY_REFUSED:
    "[OpenRouter Video] Provider refused generation under its content policy",
  HTTP_RETRY: "Endpoint request completed on retry",
  HTTP_READ_ABORTED_ON_PAGEHIDE: "Endpoint read aborted during page unload",
  HTTP_READ_LOST_OFFLINE: "Endpoint read lost offline, refetched on reconnect",
  // A read the network lost before any HTTP response whose next read of the
  // same query succeeded before the page hid (lost-read-report.ts).
  HTTP_READ_RECOVERED_AFTER_LOSS:
    "Endpoint read lost before any response, recovered by the next read",
  // A read lost while the page was hidden whose page unloaded before it
  // could be read again and without showing the failure (lost-read-report.ts
  // "left-unseen", or a retry still waiting when the hidden page unloaded).
  HTTP_READ_LEFT_UNSEEN:
    "Endpoint read lost on a hidden page that unloaded before reading it again",
  HTTP_READ_LOST_VIEW_CLOSED:
    "Endpoint read lost after its view closed, nobody waited for it",
  // The question whether a lost write arrived got lost too; the write reports.
  HTTP_LOST_WRITE_CHECK_UNANSWERED:
    "Check for a lost write got no answer, the write reports its own outcome",
  HTTP_WRITE_ADMITTED_RESPONSE_LOST:
    "Endpoint write stored by the server, browser lost the response",
  HTTP_WRITE_RECOVERED_AFTER_LOSS:
    "Endpoint write lost before any response, delivered by its one resend",
  // The person closed the page during the loss; text and files are stored, and
  // the next page of this chat gives them back (unsent-message.ts).
  HTTP_WRITE_LEFT_TO_NEXT_PAGE:
    "Endpoint write lost as its page closed, stored for the next page",
  // A write the browser never sent because the device was offline; its one
  // retry, if any, got a refusal; the user was asked to try again
  // (call-api.ts isOfflineUnsentWrite).
  // A 402 credit refusal whose headers arrived and whose body the browser
  // lost; the caller showed the credit card from the status alone.
  HTTP_CREDIT_REFUSAL_BODY_LOST:
    "Credit refusal body lost after its 402 status, credit card shown",
  HTTP_WRITE_LOST_OFFLINE:
    "Endpoint write not sent while the device was offline, user asked to retry",
  // A response from a server on another build than the page failed the page's
  // response schema; the user was asked to reload (call-api.ts).
  // A report-only Content-Security-Policy violation: nothing was blocked
  // (global-error-listeners.ts cspViolationOutcome).
  CSP_REPORT_ONLY_VIOLATION: "CSP report-only violation, nothing blocked",
  HTTP_RESPONSE_BUILD_SKEW:
    "Endpoint response shaped by another build than the page, reload asked",
  // A tab on an older revision than the server (seen in an API response or a
  // WebSocket acknowledgement) switched to the new one: by itself, or by
  // loading the page the user opened next in full (logger/stale-build.ts).
  STALE_TAB_RELOADED: "Tab on an older build reloaded itself while idle",
  STALE_TAB_PAGE_CHANGED:
    "Tab on an older build loaded the next page from the new one",
  // The old page could not go on: an answer it cannot read, or a file that is
  // gone after the one recovery reload (logger/update-notice.ts).
  UPDATE_NOTICE_SHOWN:
    "Page could not go on, notice with a refresh button shown",
  // Only tabs on builds before 2026-12-31 still send this one.
  STALE_TAB_UPDATE_PROMPTED:
    "Tab on an older build asked the user to reload (typed text or reload tried)",
  HTTP_TELEMETRY_DROPPED_ON_HIDDEN_UNLOAD:
    "Hidden telemetry request dropped before page unload",
  NETWORK_PORTAL_INTERCEPTED:
    "[network] Third-party HTML portal intercepted API request",
  FOREIGN_PROXY_RATE_LIMITED:
    "[network] Proxy outside our edge answered 429 rate limited",
  WEB_VITALS_BLOCKED:
    "[analytics] Web vitals telemetry intercepted by client content blocker",
  TRACKING_BLOCKED:
    "[analytics] Engagement write intercepted by the browser's tracker blocker",
  // Lost before any HTTP response (and on its immediate retry): the reporter
  // keeps the batch and sends it again on the next online/hidden flush.
  WEB_VITALS_REQUEUED:
    "[analytics] Web vitals batch lost to the network, queued for the next send",
  MICROPHONE_PERMISSION_HANDLED:
    "STT: Browser microphone denial guidance shown",
  MICROPHONE_MISSING_HANDLED:
    "STT: No microphone on the device, guidance shown",
  MICROPHONE_API_MISSING_HANDLED:
    "STT: Browser without a microphone API, guidance shown",
  STT_CREDIT_REFUSAL_HANDLED: "STT: Recording kept after a credit refusal",
  STT_MIC_TAP_DISCARDED: "STT: Mic tap shorter than one second discarded",
  STT_MIC_SILENT_INPUT:
    "STT: Microphone sent only digital silence, user told to check the input",
  INDEXED_DB_BACKING_STORE_UNAVAILABLE:
    "[storage] IndexedDB backing store unavailable, localStorage used",
  LOCAL_STORAGE_VALUE_OVER_BUDGET:
    "[storage] Value larger than the browser's whole localStorage budget kept for this page",
  EXTERNAL_IMAGE_BLOCKED_BY_CLIENT:
    "[client] External image and its self-hosted copy blocked by the visitor's content blocker",
  IMAGE_BLOCKED_BY_CLIENT:
    "[client] Same-origin image blocked before request by the visitor's content blocker",
  LARGE_VALUE_KEPT_FOR_PAGE:
    "[storage] Attachment draft kept for this page only, IndexedDB unavailable",
  INDEXED_DB_REMOVE_VERIFIED:
    "[storage] IndexedDB key already absent after interrupted removal",
  INDEXED_DB_HIDDEN_WRITE_RECOVERED:
    "[storage] IndexedDB write recovered after hidden-tab transaction abort",
  INDEXED_DB_HIDDEN_READ_RECOVERED:
    "[storage] IndexedDB read recovered after hidden-tab open abort",
  INDEXED_DB_HIDDEN_READ_ABORTED:
    "[storage] IndexedDB read aborted on hidden tab left unseen",
  HTTP_ADMISSION_RETRY: "API request completed after edge admission retry",
  FETCH_REQUEST: "Fetch URL recovered via scraper request mode",
  FETCH_NO_CONTENT: "Fetch URL target returned no content",
  FETCH_ROBOTS_DISALLOWED: "Fetch URL refused by the site's robots policy",
  FETCH_SITE_REFUSAL: "[Fetch URL] Site returned a refusal",
  FETCH_BROWSER: "Fetch URL recovered via scraper browser mode",
  FETCH_HEDGE_WON:
    "Fetch URL scraper race ended with an intentional cancellation",
  FETCH_DIRECT: "Fetch URL recovered via direct fetch",
  // Which lane delivered each page: what the paid scraper is still needed for.
  FETCH_PAGE_DIRECT: "Fetch URL page read by our own fetch alone",
  FETCH_PAGE_DIRECT_BESIDE_SCRAPER:
    "Fetch URL page read by our own fetch while a scraper call was running or had failed",
  FETCH_PAGE_BROWSER: "Fetch URL page read by the scraper browser",
  FETCH_PAGE_REQUEST: "Fetch URL page read by the scraper request mode",
  FETCH_PAGE_SCRAPINGBEE: "Fetch URL page read by the second scraper",
  FETCH_PAGE_NONE: "Fetch URL delivered no page",
  // Where the address of a missing page (404, 410, unknown host) came from.
  FETCH_DEAD_ADDRESS_USER: "Fetch URL dead address written by the user",
  FETCH_DEAD_ADDRESS_SEARCH: "Fetch URL dead address from a search result",
  FETCH_DEAD_ADDRESS_PAGE: "Fetch URL dead address from a page read before",
  FETCH_DEAD_ADDRESS_TOOL: "Fetch URL dead address from another tool result",
  FETCH_DEAD_ADDRESS_ANSWER: "Fetch URL dead address from an earlier answer",
  FETCH_DEAD_ADDRESS_INSTRUCTIONS:
    "Fetch URL dead address from the instructions",
  FETCH_DEAD_ADDRESS_INVENTED: "Fetch URL dead address seen nowhere before",
  FETCH_DEAD_ADDRESS_UNKNOWN: "Fetch URL dead address of unknown source",
  FETCH_STATUSLESS_PAGE:
    "Fetch URL delivered a verified page the scraper sent without the site status",
  HOST_CPU_STEAL: "[EventLoop] Lag coincided with host CPU steal",
  HOST_CPU_CONTENTION:
    "[EventLoop] Lag while other host processes saturated the CPU",
  RELATED_POOL_BURST_NOTIFIED: "Anti-farming related-pool burst alert sent",
  STREAMING_THREAD_DELETED:
    "[thread-delete] Deleted streaming thread and cancelled its run",
  PROXY_CLIENT_DISCONNECTED_BODY:
    "[Proxy] Client disconnected while sending request body",
  ANONYMOUS_RENDER_SHED:
    "[Proxy] Anonymous page render over the network or node cap answered with retry",
  MODELSLAB_VIDEO_POLICY_REFUSED:
    "[ModelsLab Video] Provider refused generation under its content policy",
  AIMLAPI_IMAGE_POLICY_REFUSED:
    "[AIMLAPI Images] Provider refused generation under its content policy",
  AIMLAPI_VIDEO_POLICY_REFUSED:
    "[AIMLAPI Video] Provider refused generation under its content policy",
  AIMLAPI_SEEDREAM_SUBMITTED: "[AIMLAPI Images] Seedream 5.5 request submitted",
  AIMLAPI_REFERENCE_TOO_LARGE:
    "[AIMLAPI Images] Reference image larger than the request limit",
  AIMLAPI_SEEDREAM_COPYRIGHT_REFUSED:
    "[AIMLAPI Images] Seedream 5.5 output refused for copyright",
  AIMLAPI_SEEDREAM_USAGE_POLICY_REFUSED:
    "[AIMLAPI Images] Seedream 5.5 request refused under usage policy",
  AIMLAPI_BURST_RATE_LIMITED:
    "[AIMLAPI] Per-account burst rate limit shaped request before upstream call",
  AIMLAPI_POLICY_COOLDOWN_REFUSED:
    "[AIMLAPI] Strict-family policy cooldown steered request away from upstream",
  V1_CALLER_DISCONNECTED:
    "[v1] Caller closed the connection before the model answered",
  V1_CONTENT_FILTER_REFUSED:
    "[v1] Provider blocked the request and returned no answer",
  V1_MEDIA_JOB_CREDITS_REFUSED:
    "[v1] Media job refused for credits before provider dispatch, not billed",
  V1_IMAGE_INPUT_UNSUPPORTED:
    "[v1] Image input sent to a model whose listed inputs exclude images refused",
  MODEL_THREAD_READ_REFUSED:
    "[Chat] Model tool read of a thread the server does not hold refused",
  UNKNOWN_THREAD_ADDRESS_OPENED:
    "Messages of an unknown chat asked for by address, not by a page",
  OWN_DELETED_THREAD_REQUESTED:
    "[Chat] Stale tab asked for a private thread its owner deleted, answered gone",
  SCRIPTED_SKILL_LANDING_MISS:
    "Missing skill landing page requested by a script",
  MODEL_SKILL_LOOKUP_REFUSED:
    "[AiStreamRun] Model tool call named a skill that does not exist",
  // A stored pick (chat settings, favorite, API caller) of a model none of
  // whose routes serve on this instance (e.g. an UNBOTTLED-only model without
  // an unbottled inference connection): refused with the model's name.
  CHAT_MODEL_UNSERVABLE_REFUSED:
    "[Setup] Picked model has no servable route here, refused with its name",
  TTS_VOICE_LANGUAGE_UNSUPPORTED:
    "[Streaming TTS] Selected voice does not speak the requested language",
  // The STT provider completed cleanly and explicitly returned an empty
  // transcript with zero speech segments (e.g. silence or a 0.23 s mic tap).
  STT_NO_SPEECH_DETECTED: "[STT] Provider reported no speech in audio",
  COMPACTING_INPUT_UNAFFORDABLE:
    "[Compacting] Input exceeded available credits before inference",
  COMPACTING_OVERSIZED_TEXT_CAPPED:
    "[Compacting] Cut texts too large to summarize to head and tail",
  COMPACTING_USER_CANCELLED: "[Compacting] Summarization stopped by user",
  CONTEXT_OLDER_MESSAGES_DROPPED:
    "[Truncation] Dropped older messages to fit the context window",
  PUBLIC_CAP_SIGNED_IN_LEAD_REFUSED:
    "[PublicCap] lead-cap: signed-in free user request refused",
  PUBLIC_CAP_SIGNED_IN_IP_REFUSED:
    "[PublicCap] ip-cap: signed-in free user request refused",
  MEDIA_WALLET_BELOW_ESTIMATE: "[MediaGen] Wallet balance refused generation",
  GAP_FILL_BRIDGE_USER_CANCELLED: "[GapFill] Bridge call stopped by user",
  GAP_FILL_BRIDGE_SUPERSEDED:
    "[GapFill] Bridge stopped when a newer run replaced its parent",
  GAP_FILL_BRIDGE_REFUSAL_FALLBACK_RECOVERED:
    "[GapFill] Bridge recovered from provider content refusal via fallback",
  GAP_FILL_BRIDGE_PROVIDER_FALLBACK_RECOVERED:
    "[GapFill] Bridge recovered via fallback after a recorded provider failure",
  GAP_FILL_BRIDGE_CONTENT_REFUSED:
    "[GapFill] Bridge refused by all tried providers under content policy",
  API_LOCKED_ALLOWANCE_INSUFFICIENT:
    "Locked API account could not afford a /v1 request",
  AI_STREAM_HEADLESS_CREDIT_REFUSED:
    "[AiStream] Headless run refused for insufficient credits",
  // A headless run's pre-call was refused for something only a human can
  // give (consent, public rules): the run stops at once and the scheduler
  // raises the task's human-action incident (the alert).
  HEADLESS_RUN_NEEDS_HUMAN:
    "[AiStream] Headless run stopped: a pre-call needs a human first",
  // Our own provider account refuses every request (spend cap, balance):
  // logged once per episode at warn by the provider wrapper, each further
  // request it answered (chat, /v1, proxy) is counted here.
  PROVIDER_ACCOUNT_HOLD_REFUSAL:
    "[Provider] Request refused while our provider account is held",
  // An API 5xx typed EXTERNAL_SERVICE_ERROR: the app logged it as "API
  // Error" and the failing call logged its cause; the proxy counts it.
  EXTERNAL_SERVICE_FAILURE_RELAYED:
    "[Proxy] API answered an external-service failure the app logged",
  // Every search engine answered 200 with zero candidates for the query (the
  // suppliers' own "no matches", nothing filtered by us); the tool returns an
  // empty result list and the model says so.
  WEB_SEARCH_NO_MATCHES: "Web search found no matches at any supplier",
  QUEUED_MESSAGE_CREDIT_REFUSED:
    "[Queue] Queued message refused for credits; the thread showed the refusal",
  PROVIDER_HOLD_BUBBLE_SHOWN:
    "Chat: Provider-unavailable bubble shown during a provider account hold",
  CARD_CAPTURE_REFUNDED_BEFORE_FULFILLMENT:
    "Verified card payment refunded before fulfillment",
  // The decision is stored in card_payment_block_decisions.
  CARD_TESTING_BLOCKED: "Card checkout blocked after card testing",
} as const;

/** The shared task runner reports closed-day infrastructure counts at warning level. */
export const HOST_CPU_STEAL_DAILY_WARNING =
  "[EventLoop] Host CPU steal daily summary";

export type OperationalOutcomeName =
  (typeof OperationalOutcome)[keyof typeof OperationalOutcome];

const OUTCOMES = new Set<string>(Object.values(OperationalOutcome));
const CLIENT_OUTCOMES = new Set<string>([
  OperationalOutcome.STALE_TAB_PAGE_CHANGED,
  OperationalOutcome.UPDATE_NOTICE_SHOWN,
  OperationalOutcome.CHUNK_RELOAD,
  OperationalOutcome.CHUNK_LATER_NAVIGATION,
  OperationalOutcome.CHUNK_ABORTED_ON_PAGEHIDE,
  OperationalOutcome.CHUNK_ABORTED_BY_PAGE_NAVIGATION,
  OperationalOutcome.CHUNK_RETRY_RECOVERED,
  OperationalOutcome.CHUNK_VIRTUAL_CLOCK_TIMEOUT,
  OperationalOutcome.CHUNK_LEFT_UNSEEN,
  OperationalOutcome.EXTENSION_EXCEPTION,
  OperationalOutcome.BRAVE_WALLET_EXCEPTION,
  OperationalOutcome.IOS_BRAVE_OPAQUE_SCRIPT_ERROR,
  OperationalOutcome.IOS_OPERA_OPAQUE_SCRIPT_ERROR,
  OperationalOutcome.WEBVIEW_BRIDGE_EXCEPTION,
  OperationalOutcome.INJECTED_SNIPPET_EXCEPTION,
  OperationalOutcome.TRANSLATOR_RECURSION_EXCEPTION,
  OperationalOutcome.TRANSLATED_HYDRATION_MISMATCH,
  OperationalOutcome.EXTENSION_HYDRATION_MISMATCH,
  OperationalOutcome.TRANSLATOR_SCRIPT_REJECTION,
  OperationalOutcome.RESIZE_OBSERVER_SETTLED,
  OperationalOutcome.NEXT_REDIRECT_FLIGHT_ERROR,
  OperationalOutcome.DOM_ADJUSTED,
  OperationalOutcome.DOM_TRANSLATOR_DETACHED,
  OperationalOutcome.MARKDOWN_IMAGE_FALLBACK,
  OperationalOutcome.IMAGE_RETRY_RECOVERED,
  OperationalOutcome.EXTERNAL_IMAGE_PREVIEW_FALLBACK,
  OperationalOutcome.CRAWLER_IMAGE_SKIPPED,
  OperationalOutcome.FOREIGN_SCRIPT_LOAD_FAILED,
  OperationalOutcome.TRANSLATOR_STYLESHEET_LOAD_FAILED,
  OperationalOutcome.TRANSLATOR_IMAGE_LOAD_FAILED,
  OperationalOutcome.SCRIPT_MADE_LOAD_ERROR,
  OperationalOutcome.FOREIGN_SOURCELESS_IMAGE,
  OperationalOutcome.FOREIGN_SOURCELESS_MEDIA,
  OperationalOutcome.TTS_AUTOPLAY_BLOCKED,
  OperationalOutcome.LOCAL_MEDIA_FORMAT_UNSUPPORTED,
  OperationalOutcome.MEDIA_START_CANCELLED,
  OperationalOutcome.CONTENT_FILTER_BUBBLE_SHOWN,
  OperationalOutcome.CONTEXT_REFUSAL_BUBBLE_SHOWN,
  OperationalOutcome.SERVER_LOGGED_STREAM_ERROR_BUBBLE_SHOWN,
  OperationalOutcome.WS_TRANSPORT_RESTORED,
  OperationalOutcome.WS_REPLAY_RESTORED,
  OperationalOutcome.WS_DELTA_FOR_UNKNOWN_ITEM,
  OperationalOutcome.WS_CLOSED_ON_UNLOAD,
  OperationalOutcome.WS_LOGIN_ENDED,
  OperationalOutcome.WS_SESSION_COOKIES_CLEARED,
  OperationalOutcome.GUEST_IDENTITY_RENEWED,
  OperationalOutcome.WS_BACKGROUND_OUTAGE_HELD,
  OperationalOutcome.WS_POST_WAKE_OUTAGE_HELD,
  OperationalOutcome.WS_RECOVERED_DURING_WAKE_CONFIRM,
  OperationalOutcome.WS_BACKGROUND_OUTAGE_LEFT_UNSEEN,
  OperationalOutcome.WS_BACKGROUND_OUTAGE_RECOVERED_UNSEEN,
  OperationalOutcome.WS_OUTAGE_VISITOR_NETWORK_DOWN,
  OperationalOutcome.WS_HANDSHAKE_ALTERED_BY_NETWORK,
  OperationalOutcome.WS_EVENT_STREAM_FALLBACK,
  OperationalOutcome.WS_EVENT_STREAM_UPGRADED,
  OperationalOutcome.WEB_STORAGE_DISABLED_BY_HOST_APP,
  OperationalOutcome.HTTP_RETRY,
  OperationalOutcome.HTTP_READ_ABORTED_ON_PAGEHIDE,
  OperationalOutcome.HTTP_READ_LOST_OFFLINE,
  OperationalOutcome.HTTP_READ_RECOVERED_AFTER_LOSS,
  OperationalOutcome.HTTP_READ_LEFT_UNSEEN,
  OperationalOutcome.HTTP_READ_LOST_VIEW_CLOSED,
  OperationalOutcome.HTTP_LOST_WRITE_CHECK_UNANSWERED,
  OperationalOutcome.HTTP_WRITE_ADMITTED_RESPONSE_LOST,
  OperationalOutcome.HTTP_WRITE_LOST_OFFLINE,
  OperationalOutcome.HTTP_RESPONSE_BUILD_SKEW,
  OperationalOutcome.STALE_TAB_RELOADED,
  OperationalOutcome.STALE_TAB_UPDATE_PROMPTED,
  OperationalOutcome.CSP_REPORT_ONLY_VIOLATION,
  OperationalOutcome.HTTP_CREDIT_REFUSAL_BODY_LOST,
  OperationalOutcome.HTTP_WRITE_RECOVERED_AFTER_LOSS,
  OperationalOutcome.HTTP_WRITE_LEFT_TO_NEXT_PAGE,
  OperationalOutcome.HTTP_TELEMETRY_DROPPED_ON_HIDDEN_UNLOAD,
  OperationalOutcome.NETWORK_PORTAL_INTERCEPTED,
  OperationalOutcome.FOREIGN_PROXY_RATE_LIMITED,
  OperationalOutcome.WEB_VITALS_BLOCKED,
  OperationalOutcome.TRACKING_BLOCKED,
  OperationalOutcome.WEB_VITALS_REQUEUED,
  OperationalOutcome.MICROPHONE_PERMISSION_HANDLED,
  OperationalOutcome.MICROPHONE_MISSING_HANDLED,
  OperationalOutcome.MICROPHONE_API_MISSING_HANDLED,
  OperationalOutcome.STT_CREDIT_REFUSAL_HANDLED,
  OperationalOutcome.STT_MIC_TAP_DISCARDED,
  OperationalOutcome.STT_MIC_SILENT_INPUT,
  OperationalOutcome.INDEXED_DB_BACKING_STORE_UNAVAILABLE,
  OperationalOutcome.LOCAL_STORAGE_VALUE_OVER_BUDGET,
  OperationalOutcome.LARGE_VALUE_KEPT_FOR_PAGE,
  OperationalOutcome.EXTERNAL_IMAGE_BLOCKED_BY_CLIENT,
  OperationalOutcome.IMAGE_BLOCKED_BY_CLIENT,
  OperationalOutcome.INDEXED_DB_REMOVE_VERIFIED,
  OperationalOutcome.INDEXED_DB_HIDDEN_WRITE_RECOVERED,
  OperationalOutcome.INDEXED_DB_HIDDEN_READ_RECOVERED,
  OperationalOutcome.INDEXED_DB_HIDDEN_READ_ABORTED,
  OperationalOutcome.HTTP_ADMISSION_RETRY,
  OperationalOutcome.PROVIDER_HOLD_BUBBLE_SHOWN,
  OperationalOutcome.UNAVAILABLE_MEDIA_PLACEHOLDER_SHOWN,
  OperationalOutcome.CHAT_ATTACHMENT_FILE_GONE,
  OperationalOutcome.CHAT_DELETE_ALREADY_GONE,
]);

// Keep the report envelope compatible with the error-log endpoint during
// deploys. The reserved message carries a counter, with no error metadata.
export const OUTCOME_REPORT_PREFIX = "[operational outcome] ";
export const MAX_OUTCOME_COUNT = 1_000;

export function isOperationalOutcome(
  message: string,
): message is OperationalOutcomeName {
  return OUTCOMES.has(message);
}

export function isClientOperationalOutcome(
  message: string,
): message is OperationalOutcomeName {
  return CLIENT_OUTCOMES.has(message);
}

export function boundedOutcomeCount(count: number): number {
  return Math.min(Math.max(1, count), MAX_OUTCOME_COUNT);
}
