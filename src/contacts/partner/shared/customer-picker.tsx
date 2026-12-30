"use client";

import { Button } from "next-vibe/ui/components/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "next-vibe/ui/components/command";
import { Div } from "next-vibe/ui/components/div";
import { Search } from "next-vibe/ui/components/icons/Search";
import { UserPlus } from "next-vibe/ui/components/icons/UserPlus";
import { X } from "next-vibe/ui/components/icons/X";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "next-vibe/ui/components/popover";
import { Span } from "next-vibe/ui/components/span";
import {
  useWidgetLocale,
  useWidgetLogger,
  useWidgetNavigation,
  useWidgetUser,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useApiQuery } from "next-vibe/unified-ui/hooks/use-api-query";
import { type JSX, useEffect, useState } from "react";
import { z } from "zod";

import { PartnerRoleFilter, PartnerStatusFilter } from "../../enum";
import { scopedTranslation } from "../../i18n";
import partnerGetDefinition from "../[partnerId]/get/definition";
import partnerListDefinition from "../list/definition";

const pickedSchema = z.object({
  id: z.string(),
  name: z.string(),
  email: z.string().nullable(),
});
export type PickedCustomer = z.infer<typeof pickedSchema>;

const SEARCH_DELAY_MS = 200;

/**
 * Who a document goes to or comes from: one wide field that searches the contacts
 * while typing and adds a new one without leaving the document.
 */
export function CustomerPicker({
  companyId,
  selected,
  partnerRole = "customer",
  searchAcrossCompanies = false,
  suggestSearch = "",
  placeholder,
  alternatePlaceholder,
  suggestedLabel,
  searchPlaceholder,
  existingOnly = false,
  primary = false,
  invalid = false,
  disabled = false,
  onSelect,
  onClear,
}: {
  companyId: string | undefined;
  selected: { name: string; email: string | null } | undefined;
  /** A supplier for bills, a customer for quotes and invoices. */
  partnerRole?: "customer" | "supplier";
  searchAcrossCompanies?: boolean;
  suggestSearch?: string;
  placeholder?: string;
  alternatePlaceholder?: string;
  suggestedLabel?: (customer: PickedCustomer) => string;
  searchPlaceholder?: string;
  /** Keep selection within the requested role and omit contact creation. */
  existingOnly?: boolean;
  primary?: boolean;
  invalid?: boolean;
  disabled?: boolean;
  onSelect: (customer: PickedCustomer) => void;
  /** Offered where a record may stay without a customer. */
  onClear?: () => void;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(useWidgetLocale());
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const navigation = useWidgetNavigation();
  const [open, setOpen] = useState(false);
  const suggestedEmail = suggestSearch.trim();
  const [text, setText] = useState(suggestedEmail);
  const [search, setSearch] = useState(suggestedEmail);
  const prefetchSuggestion = Boolean(
    suggestedLabel && !selected && suggestedEmail,
  );
  useEffect(() => {
    const timer = setTimeout(() => setSearch(text.trim()), SEARCH_DELAY_MS);
    return (): void => clearTimeout(timer);
  }, [text]);

  const list = useApiQuery({
    endpoint: partnerListDefinition.GET,
    requestData: {
      companyId,
      search: search || undefined,
      // Without a search the customers come first to mind; a search finds
      // every contact, and the document makes them a customer.
      role:
        search && !searchAcrossCompanies && !existingOnly
          ? PartnerRoleFilter.ALL
          : partnerRole === "supplier"
            ? PartnerRoleFilter.VENDOR
            : PartnerRoleFilter.CUSTOMER,
      status: PartnerStatusFilter.ACTIVE,
      recordsOnly: true,
      page: 1,
      pageSize: 8,
    },
    options: {
      enabled:
        (open || prefetchSuggestion) &&
        (Boolean(companyId) || searchAcrossCompanies),
      // One result per search, apart from the contact list's own page.
      queryKey: `${partnerRole}-picker:${companyId ?? ""}:${searchAcrossCompanies}:${existingOnly}:${search}`,
    },
    logger,
    user,
  });
  const typedName = text.trim();
  // Enter must never choose a contact from the previous search.
  const waitingForSearch = search !== typedName || list.isLoadingFresh;
  const contacts = (
    waitingForSearch ? [] : (list.data?.partners ?? [])
  ).flatMap((partner) =>
    partner.partnerId
      ? [{ id: partner.partnerId, name: partner.name, email: partner.email }]
      : [],
  );

  const suggested =
    prefetchSuggestion && search === suggestedEmail && list.data?.total === 1
      ? contacts.find(
          (contact) =>
            contact.email?.toLowerCase() === suggestedEmail.toLowerCase(),
        )
      : undefined;

  const pick = (customer: PickedCustomer): void => {
    setOpen(false);
    setText(suggestedEmail);
    setSearch(suggestedEmail);
    onSelect(customer);
  };
  const addNew = (name: string): void => {
    setOpen(false);
    void import("../create/definition").then((create) =>
      navigation.push(create.default.POST, {
        data: {
          companyId,
          name,
          isCustomer: partnerRole === "customer",
          isVendor: partnerRole === "supplier",
        },
        renderInModal: true,
        pickerCallback: (value) => {
          const created = pickedSchema.safeParse(value);
          if (created.success) {
            pick(created.data);
          }
        },
      }),
    );
  };

  const createOption = (
    <CommandGroup>
      <CommandItem value="new-contact" onSelect={() => addNew(typedName)}>
        <UserPlus className="mr-2 size-4 shrink-0" />
        {typedName
          ? t("widget.pickNewNamed", { name: typedName })
          : t(
              partnerRole === "supplier"
                ? "widget.pickNewSupplier"
                : "widget.pickNewCustomer",
            )}
      </CommandItem>
    </CommandGroup>
  );

  const picker = (
    <Popover
      open={open}
      onOpenChange={(next) => {
        if (next && suggestSearch) {
          setText(suggestSearch);
          setSearch(suggestSearch);
        }
        setOpen(next);
      }}
    >
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant={primary && !suggested ? "default" : "outline"}
          disabled={disabled}
          aria-invalid={invalid}
          className={`h-auto min-h-12 w-full justify-start gap-3 px-3 py-2 text-left font-normal ${invalid ? "border-destructive" : ""}`}
        >
          {selected ? (
            <>
              <Span className="flex min-w-0 flex-1 flex-col">
                <Span className="whitespace-normal wrap-anywhere text-base font-semibold">
                  {selected.name}
                </Span>
                {selected.email && (
                  <Span className="whitespace-normal wrap-anywhere text-xs text-muted-foreground">
                    {selected.email}
                  </Span>
                )}
              </Span>
              <Span className="shrink-0 text-sm text-primary">
                {t("widget.pickChange")}
              </Span>
            </>
          ) : (
            <>
              <Search className="size-4 shrink-0 text-muted-foreground" />
              <Span
                className={
                  primary && !suggested
                    ? "wrap-anywhere"
                    : "wrap-anywhere text-muted-foreground"
                }
              >
                {(suggested ? alternatePlaceholder : placeholder) ??
                  t(
                    partnerRole === "supplier"
                      ? "widget.pickSupplier"
                      : "widget.pickCustomer",
                  )}
              </Span>
            </>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent
        align="start"
        className="w-[var(--radix-popover-trigger-width)] min-w-72 p-0"
      >
        <Command shouldFilter={false}>
          <CommandInput
            value={text}
            onValueChange={setText}
            placeholder={searchPlaceholder ?? t("widget.pickSearch")}
          />
          <CommandList>
            {!existingOnly && companyId && !typedName && createOption}
            {waitingForSearch ? (
              <Span
                className="block px-3 py-2 text-sm text-muted-foreground"
                aria-live="polite"
              >
                {t("widget.loading")}
              </Span>
            ) : (
              contacts.length === 0 && (
                <CommandEmpty>{t("widget.noMatch")}</CommandEmpty>
              )
            )}
            {contacts.length > 0 && (
              <CommandGroup>
                {contacts.map((contact) => (
                  <CommandItem
                    key={contact.id}
                    value={contact.id}
                    onSelect={() => pick(contact)}
                  >
                    <Div className="flex min-w-0 flex-1 flex-col">
                      <Span className="wrap-anywhere font-medium">
                        {contact.name}
                      </Span>
                      {contact.email && (
                        <Span className="whitespace-normal wrap-anywhere text-xs text-muted-foreground">
                          {contact.email}
                        </Span>
                      )}
                    </Div>
                  </CommandItem>
                ))}
              </CommandGroup>
            )}
            {!existingOnly &&
              companyId &&
              typedName &&
              !waitingForSearch &&
              createOption}
            {!waitingForSearch && onClear && selected && (
              <CommandGroup>
                <CommandItem
                  value="no-contact"
                  onSelect={() => {
                    setOpen(false);
                    onClear();
                  }}
                >
                  <X className="mr-2 size-4" />
                  {t("widget.pickNone")}
                </CommandItem>
              </CommandGroup>
            )}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );

  return (
    <Div className="flex min-w-0 flex-col items-start gap-1">
      {suggested && suggestedLabel && (
        <Button
          type="button"
          variant={primary ? "default" : "outline"}
          disabled={disabled}
          className="h-auto min-h-10 max-w-full whitespace-normal text-start"
          onClick={() => pick(suggested)}
        >
          {suggestedLabel(suggested)}
        </Button>
      )}
      <Div className="w-full">{picker}</Div>
      {!existingOnly && !selected && !disabled && companyId && (
        <Button
          type="button"
          size="sm"
          variant="link"
          className="h-auto min-h-9 px-0"
          onClick={() => addNew("")}
        >
          {t(
            partnerRole === "supplier"
              ? "widget.pickNewSupplier"
              : "widget.pickNewCustomer",
          )}
        </Button>
      )}
    </Div>
  );
}

/** The picker for a form that stores only the contact's id. */
export function PartnerIdPicker({
  companyId,
  partnerId,
  knownName,
  partnerRole = "customer",
  invalid,
  disabled,
  onSelect,
  onClear,
}: {
  companyId: string | undefined;
  partnerId: string | undefined;
  /** Name of a saved choice while its contact loads. */
  knownName?: string | null;
  partnerRole?: "customer" | "supplier";
  invalid?: boolean;
  disabled?: boolean;
  onSelect: (partnerId: string) => void;
  onClear?: () => void;
}): JSX.Element {
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const [picked, setPicked] = useState<PickedCustomer>();
  const contact = useApiQuery({
    endpoint: partnerGetDefinition.GET,
    urlPathParams: { partnerId: partnerId ?? "" },
    options: { enabled: Boolean(partnerId) && picked?.id !== partnerId },
    logger,
    user,
  }).data;
  const selected = !partnerId
    ? undefined
    : picked?.id === partnerId
      ? picked
      : contact?.id === partnerId
        ? { name: contact.name, email: contact.email }
        : knownName
          ? { name: knownName, email: null }
          : undefined;
  return (
    <CustomerPicker
      companyId={companyId}
      selected={selected}
      partnerRole={partnerRole}
      invalid={invalid}
      disabled={disabled}
      onClear={onClear}
      onSelect={(choice) => {
        setPicked(choice);
        onSelect(choice.id);
      }}
    />
  );
}
