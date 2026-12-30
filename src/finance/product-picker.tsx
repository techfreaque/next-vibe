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
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "next-vibe/ui/components/popover";
import { Span } from "next-vibe/ui/components/span";
import { formatMoney } from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetLocale,
  useWidgetLogger,
  useWidgetUser,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useApiQuery } from "next-vibe/unified-ui/hooks/use-api-query";
import { type JSX, useEffect, useState } from "react";

import productListDefinition from "@/products/catalog/list/definition";
import { scopedTranslation as productsTranslation } from "@/products/i18n";

const SEARCH_DELAY_MS = 200;

/** Searches the product list while typing and hands over the picked product. */
export function ProductPicker({
  companyId,
  disabled = false,
  showSalesPrice = false,
  onSelect,
}: {
  companyId: string | undefined;
  disabled?: boolean;
  /** The sales price means nothing on an order to a supplier. */
  showSalesPrice?: boolean;
  onSelect: (product: {
    id: string;
    name: string;
    defaultTaxRate?: number | null;
  }) => void;
}): JSX.Element {
  const locale = useWidgetLocale();
  const { t } = productsTranslation.scopedT(locale);
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [search, setSearch] = useState("");
  useEffect(() => {
    const timer = setTimeout(() => setSearch(text.trim()), SEARCH_DELAY_MS);
    return (): void => clearTimeout(timer);
  }, [text]);

  const list = useApiQuery({
    endpoint: productListDefinition.GET,
    requestData: {
      filters: { companyId, isActive: true, search: search || undefined },
      page: 1,
      pageSize: 20,
    },
    options: {
      enabled: open && Boolean(companyId),
      queryKey: `product-picker:${companyId ?? ""}:${search}`,
    },
    logger,
    user,
  });
  const products = list.data?.products ?? [];

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="-ml-2 h-7 px-2 text-xs text-primary"
          disabled={disabled || !companyId}
        >
          {t("documentLine.pick")}
        </Button>
      </PopoverTrigger>
      <PopoverContent
        align="start"
        className="w-96 max-w-[calc(100vw-1.5rem)] p-0"
      >
        <Command shouldFilter={false}>
          <CommandInput
            value={text}
            onValueChange={setText}
            placeholder={t("documentLine.searchProduct")}
          />
          <CommandList>
            {!list.isLoading && products.length === 0 && (
              <CommandEmpty>{t("documentLine.noProduct")}</CommandEmpty>
            )}
            {products.length > 0 && (
              <CommandGroup>
                {products.map((product) => (
                  <CommandItem
                    key={product.id}
                    value={product.id}
                    onSelect={() => {
                      setOpen(false);
                      setText("");
                      onSelect({
                        id: product.id,
                        name: product.name,
                        defaultTaxRate: product.defaultTaxRate,
                      });
                    }}
                  >
                    <Div className="flex min-w-0 flex-1 items-baseline justify-between gap-3">
                      <Span className="min-w-0 truncate">
                        {product.name}
                        {product.sku && (
                          <Span className="ml-2 text-xs text-muted-foreground">
                            {product.sku}
                          </Span>
                        )}
                      </Span>
                      {showSalesPrice && (
                        <Span className="shrink-0 text-xs tabular-nums text-muted-foreground">
                          {formatMoney(
                            product.basePrice,
                            product.currency,
                            locale,
                          )}
                        </Span>
                      )}
                    </Div>
                  </CommandItem>
                ))}
              </CommandGroup>
            )}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
