"use client";

import { Div } from "next-vibe/ui/components/div";
import type { JSX } from "react";
import { useMemo } from "react";
import type { Path } from "react-hook-form";
import { useWatch } from "react-hook-form";
import type z from "zod";

import type { InferResponseOutput } from "../../../core/definition/create";
import type { CreateApiEndpointAny } from "../../../core/definition/endpoint-base";
import { FieldDataType, WidgetType } from "../../../core/definition/enums";
import type { WidgetData } from "../../../core/utils/json";
import { withValueNonStrict } from "../../_shared/field-helpers";
import type {
  AnyChildrenConstrain,
  ArrayChildConstraint,
  ConstrainedChildUsage,
  FieldUsageConfig,
  ObjectChildrenConstraint,
  UnionObjectWidgetConfigConstrain,
} from "../../_shared/types";
import {
  useWidgetForm,
  useWidgetResponseOnly,
  useWidgetUser,
} from "../../_shared/use-widget-context";
import { isAdminAdvancedField } from "../../widgets/containers/admin-form/advanced-field-schema";
import { AdminAdvancedFields } from "../../widgets/containers/admin-form/advanced-fields";
import {
  ChildrenDataRenderer,
  type ChildSlot,
  isArrayChild,
  isUnionVariants,
  matchesSlot,
  type ProcessedChildren,
  type SlotField,
} from "./ChildrenDataRenderer";
import { WidgetRenderer } from "./WidgetRenderer";

/**
 * Get grid column span class from columns property
 * Maps columns number to Tailwind col-span classes
 * IMPORTANT: FULL class strings for Tailwind purge!
 */
function getColumnSpanClass(
  columns: number | undefined,
  defaultColumns?: number,
): string {
  const effective = columns && columns > 0 ? columns : defaultColumns;
  if (!effective || effective <= 0) {
    return "";
  }

  // JIT-safe col-span classes mapping
  const colSpanMap: Record<number, string> = {
    1: "col-span-1",
    2: "col-span-2",
    3: "col-span-3",
    4: "col-span-4",
    5: "col-span-5",
    6: "col-span-6",
    7: "col-span-7",
    8: "col-span-8",
    9: "col-span-9",
    10: "col-span-10",
    11: "col-span-11",
    12: "col-span-12",
  };

  return colSpanMap[effective] ?? "";
}

const WIDE_FIELD_TYPES: ReadonlySet<string> = new Set([
  FieldDataType.TEXTAREA,
  FieldDataType.MARKDOWN_TEXTAREA,
  FieldDataType.JSON,
  FieldDataType.TAGS,
  FieldDataType.TEXT_ARRAY,
  FieldDataType.MULTISELECT,
  FieldDataType.FILTER_PILLS,
  FieldDataType.FILE,
  FieldDataType.ENTITY_PICKER,
]);

/** Span class for a child inside the two-column form template grid. */
function getFormGridSpanClass(field: SlotField, columns?: number): string {
  const fieldType = "fieldType" in field ? field.fieldType : undefined;
  const schemaType = "schemaType" in field ? field.schemaType : undefined;
  const wide =
    (columns !== undefined && columns > 6) ||
    (typeof fieldType === "string" && WIDE_FIELD_TYPES.has(fieldType)) ||
    (schemaType !== undefined &&
      schemaType !== "primitive" &&
      schemaType !== "widget");
  return wide ? "@lg:col-span-2" : "";
}

/**
 * Render a processed child inline group as flex container
 */
function renderInlineGroup<TEndpoint extends CreateApiEndpointAny>(
  group: ProcessedChildren["inlineGroups"] extends Map<string, infer G>
    ? G
    : never,
  fieldName: string | undefined,
  defaultColumns?: number,
): JSX.Element {
  return (
    <Div className="flex items-center gap-2">
      {group.fields.map(({ name, field, data, columns }) => {
        const childFieldName = fieldName ? `${fieldName}.${name}` : name;
        const columnSpanClass = getColumnSpanClass(columns, defaultColumns);

        const element = (
          <WidgetRenderer<TEndpoint>
            key={name}
            fieldName={
              childFieldName as Path<TEndpoint["types"]["RequestOutput"]>
            }
            field={withValueNonStrict(field, data, undefined) as never}
          />
        );

        return columnSpanClass ? (
          <Div key={name} className={columnSpanClass}>
            {element}
          </Div>
        ) : (
          element
        );
      })}
    </Div>
  );
}

/**
 * Props for rendering a Record of named fields
 */
interface ObjectChildrenRendererProps<
  TKey extends string,
  TUsage extends FieldUsageConfig,
  TChildren extends ObjectChildrenConstraint<TKey, TUsage>,
> {
  childrenSchema: TChildren;
  value:
    | {
        [K in keyof TChildren]: InferResponseOutput<TChildren[K]>;
      }
    | null
    | undefined;
  fieldName: string | undefined;
  /** Default column span for children without an explicit columns prop (e.g. 12 in grid layout) */
  defaultColumns?: number;
  /** Render only the children of one form template slot */
  slot?: ChildSlot;
  /** Children sit in the two-column form template grid */
  formGrid?: boolean;
  adminAdvanced?: boolean;
}

/**
 * Props for rendering array items
 */
interface ArrayChildRendererProps<
  TKey extends string,
  TUsage extends FieldUsageConfig,
  TChild extends AnyChildrenConstrain<TKey, TUsage>,
> {
  childSchema: TChild;
  value: Array<WidgetData> | null | undefined;
  fieldName: string | undefined;
  /** Optional render callback to customize how each item is rendered */
  renderItem?: (props: {
    itemData: WidgetData;
    index: number;
    itemFieldName: string;
    childSchema: TChild;
  }) => JSX.Element;
}

/**
 * Props for rendering union variants
 */
interface UnionObjectRendererProps<
  TKey extends string,
  TUsage extends FieldUsageConfig,
  TVariants extends UnionObjectWidgetConfigConstrain<TKey, TUsage>,
> {
  variantSchemas: TVariants;
  value: Record<string, WidgetData> | null | undefined;
  fieldName: string | undefined;
  discriminator: string | undefined;
  watchedDiscriminatorValue: string | undefined;
  slot?: ChildSlot;
  formGrid?: boolean;
}

/**
 * ObjectChildrenRenderer - Renders a Record of named fields
 * Handles layout and field grouping for inline fields
 */
function ObjectChildrenRenderer<
  TKey extends string,
  TUsage extends FieldUsageConfig,
  TChildren extends ObjectChildrenConstraint<TKey, TUsage>,
  TEndpoint extends CreateApiEndpointAny,
>({
  childrenSchema,
  value,
  fieldName,
  defaultColumns,
  slot,
  formGrid = false,
  adminAdvanced = false,
}: ObjectChildrenRendererProps<TKey, TUsage, TChildren>): JSX.Element {
  const form = useWidgetForm();
  const user = useWidgetUser();
  const responseOnly = useWidgetResponseOnly();

  // Check if any child has a hidden function (request fields need form data)
  const hasRequestFields =
    childrenSchema &&
    Object.values(childrenSchema).some(
      (field) => field && "usage" in field && field.usage?.request,
    );

  // Watch entire form root to get all form data.
  // Disabled in responseOnly mode: the value prop already has all response data,
  // and form state does not track response fields (they aren't in requestSchema).
  const formDataRoot = useWatch({
    control: form.control,
    disabled: !form || !hasRequestFields || responseOnly,
  });

  // Merge form data with response data.
  // Form data takes precedence for request fields, but undefined form values
  // must NOT overwrite defined response values (response fields are not in
  // the request schema so useWatch returns undefined for them).
  const mergedValue = useMemo(():
    | Record<string, WidgetData>
    | null
    | undefined => {
    if (!formDataRoot) {
      return value as Record<string, WidgetData> | null | undefined;
    }
    const merged: Record<string, WidgetData> = {
      ...(value as Record<string, WidgetData>),
    };
    for (const [k, v] of Object.entries(
      formDataRoot as Record<string, WidgetData>,
    )) {
      if (v !== undefined) {
        merged[k] = v;
      }
    }
    return merged;
  }, [formDataRoot, value]);

  const processed = useMemo(() => {
    if (!childrenSchema) {
      return undefined;
    }
    const extracted = ChildrenDataRenderer.extractChildren(
      childrenSchema,
      mergedValue,
      { userRoles: user.roles },
    );
    const sorted = ChildrenDataRenderer.sortChildren(
      slot
        ? extracted.filter((child) =>
            matchesSlot(slot, child.field, child.data),
          )
        : extracted,
    );
    const groupResult = ChildrenDataRenderer.groupInlineFields(sorted);
    return {
      children: sorted,
      inlineGroups: groupResult.groups,
      inlineGroupMembers: groupResult.members,
    };
  }, [childrenSchema, mergedValue, user.roles, slot]);

  if (!processed || processed.children.length === 0) {
    return <></>;
  }

  const result: JSX.Element[] = [];
  const advanced: JSX.Element[] = [];
  const advancedNames: string[] = [];

  for (const child of processed.children) {
    // Skip if part of inline group (will be rendered as group)
    if (processed.inlineGroupMembers.has(child.name)) {
      // Only render once per group (at first child)
      const group = [...processed.inlineGroups.values()].find((g) =>
        g.fields.some((f) => f.name === child.name),
      );
      if (group && group.fields[0].name === child.name) {
        const groupColumnSpanClass = formGrid
          ? "@lg:col-span-2"
          : getColumnSpanClass(group.totalColumns, defaultColumns);
        const groupElement = renderInlineGroup<TEndpoint>(
          group,
          fieldName,
          defaultColumns,
        );

        result.push(
          groupColumnSpanClass ? (
            <Div
              key={`inline-group-${child.name}`}
              className={groupColumnSpanClass}
            >
              {groupElement}
            </Div>
          ) : (
            groupElement
          ),
        );
      }
      continue;
    }

    // Regular non-inline child
    const childFieldName = fieldName
      ? `${fieldName}.${child.name}`
      : child.name;
    const columnSpanClass = formGrid
      ? getFormGridSpanClass(child.field, child.columns)
      : getColumnSpanClass(child.columns, defaultColumns);

    const element = (
      <WidgetRenderer<TEndpoint>
        key={child.name}
        fieldName={childFieldName as Path<TEndpoint["types"]["RequestOutput"]>}
        field={
          withValueNonStrict(
            child.field,
            child.data,
            value as WidgetData,
          ) as never
        }
      />
    );

    const collapse =
      adminAdvanced &&
      child.field.type === WidgetType.FORM_FIELD &&
      isAdminAdvancedField(child.field);
    if (collapse) {
      advancedNames.push(childFieldName);
    }
    (collapse ? advanced : result).push(
      columnSpanClass ? (
        <Div key={child.name} className={columnSpanClass}>
          {element}
        </Div>
      ) : (
        element
      ),
    );
  }

  return (
    <>
      {result}
      {advancedNames.length > 0 && (
        <AdminAdvancedFields
          fieldNames={advancedNames}
          className="grid min-w-0 grid-cols-1 gap-4 @lg:grid-cols-2"
        >
          {advanced}
        </AdminAdvancedFields>
      )}
    </>
  );
}

ObjectChildrenRenderer.displayName = "ObjectChildrenRenderer";

/**
 * ArrayChildRenderer - Renders array items with a single child type
 */
function ArrayChildRenderer<
  TKey extends string,
  TUsage extends FieldUsageConfig,
  TChild extends AnyChildrenConstrain<TKey, TUsage>,
  TEndpoint extends CreateApiEndpointAny,
>({
  childSchema,
  value,
  fieldName,
  renderItem,
}: ArrayChildRendererProps<TKey, TUsage, TChild>): JSX.Element {
  if (!childSchema || !value || !Array.isArray(value)) {
    return <></>;
  }

  // If custom renderItem provided, use it
  if (renderItem) {
    return (
      <>
        {value.map((itemData, index) => {
          const itemFieldName = fieldName
            ? `${fieldName}.${index}`
            : String(index);

          return renderItem({
            itemData,
            index,
            itemFieldName,
            childSchema,
          });
        })}
      </>
    );
  }

  // Default rendering
  return (
    <Div className="space-y-4">
      {value.map((itemData, index) => {
        const itemFieldName = fieldName
          ? `${fieldName}.${index}`
          : String(index);

        return (
          <WidgetRenderer<TEndpoint>
            key={index}
            fieldName={
              itemFieldName as Path<TEndpoint["types"]["RequestOutput"]>
            }
            field={withValueNonStrict(childSchema, itemData, null) as never}
          />
        );
      })}
    </Div>
  );
}

ArrayChildRenderer.displayName = "ArrayChildRenderer";

/**
 * UnionObjectRenderer - Renders discriminated union variants
 * Selects the correct variant based on discriminator value
 */
function UnionObjectRenderer<
  TKey extends string,
  TUsage extends FieldUsageConfig,
  TVariants extends UnionObjectWidgetConfigConstrain<TKey, TUsage>,
>({
  variantSchemas: variants,
  value,
  fieldName,
  discriminator,
  watchedDiscriminatorValue,
  slot,
  formGrid,
}: UnionObjectRendererProps<TKey, TUsage, TVariants>): JSX.Element {
  if (!variants || variants.length === 0 || !discriminator) {
    return <></>;
  }

  // Get discriminator value from watch or value prop
  let discriminatorValue: string | undefined;
  if (watchedDiscriminatorValue !== undefined) {
    discriminatorValue = watchedDiscriminatorValue;
  } else if (value && discriminator && discriminator in value) {
    const val = value[discriminator];
    if (typeof val === "string") {
      discriminatorValue = val;
    }
  }

  // Find matching variant based on discriminator value
  const selectedVariant = variants.find((variant) => {
    if (!discriminator || !("children" in variant) || !variant.children) {
      return false;
    }

    const variantDiscriminator = variant.children[discriminator];

    if (!variantDiscriminator) {
      return false;
    }

    // For primitive fields with literals, check the schema value
    if (
      "schemaType" in variantDiscriminator &&
      variantDiscriminator.schemaType === "primitive" &&
      "schema" in variantDiscriminator
    ) {
      const schema = variantDiscriminator.schema as z.ZodTypeAny;

      // Zod stores literal values in schema._def.values array for z.literal()
      if ("_def" in schema && "values" in schema._def) {
        const def = schema._def as {
          values?: Array<string | number | bigint | boolean | null | undefined>;
        };
        if (def.values && def.values.length > 0) {
          const literalValue = def.values[0];
          const matches = literalValue === discriminatorValue;

          return matches;
        }
      }

      return false;
    }

    return false;
  });

  // Build children from selected variant or first variant (for discriminator)
  const childrenToRender: ObjectChildrenConstraint<
    TKey,
    ConstrainedChildUsage<TUsage>
  > = {};

  // Get reference variant for discriminator field
  const referenceVariant = selectedVariant || variants[0];

  if (
    referenceVariant &&
    discriminator &&
    "children" in referenceVariant &&
    referenceVariant.children
  ) {
    // Add discriminator field first from reference variant
    const refChildren = referenceVariant.children;
    if (discriminator in refChildren) {
      const discriminatorField = refChildren[discriminator];
      if (discriminatorField) {
        childrenToRender[discriminator] = discriminatorField;
      }
    }

    // Then add other fields from selected variant (if it differs from reference)
    if (
      selectedVariant &&
      "children" in selectedVariant &&
      selectedVariant.children
    ) {
      const selectedChildren = selectedVariant.children;
      for (const key in selectedChildren) {
        if (Object.prototype.hasOwnProperty.call(selectedChildren, key)) {
          if (key !== discriminator) {
            const field = selectedChildren[key];
            if (field) {
              childrenToRender[key] = field;
            }
          }
        }
      }
    }
  }

  // Render using ObjectChildrenRenderer
  // Cast: value is Record<string, WidgetData> which structurally matches at runtime
  return (
    <ObjectChildrenRenderer
      childrenSchema={childrenToRender}
      value={
        value as
          | {
              [K in keyof typeof childrenToRender]: InferResponseOutput<
                (typeof childrenToRender)[K]
              >;
            }
          | null
          | undefined
      }
      fieldName={fieldName}
      slot={slot}
      formGrid={formGrid}
    />
  );
}

UnionObjectRenderer.displayName = "UnionObjectRenderer";

interface MultiWidgetRendererProps<
  TKey extends string,
  TUsage extends FieldUsageConfig,
  TChildren extends
    | ObjectChildrenConstraint<TKey, TUsage>
    | ArrayChildConstraint<TKey, TUsage>
    | UnionObjectWidgetConfigConstrain<TKey, TUsage>
    | undefined,
> {
  childrenSchema: TChildren;
  value:
    | {
        [K in keyof TChildren]: InferResponseOutput<TChildren[K]>;
      }
    | Array<InferResponseOutput<ArrayChildConstraint<TKey, TUsage>>>
    | WidgetData
    | null
    | undefined;
  fieldName: string | undefined;
  discriminator?: string;
  watchedDiscriminatorValue?: string;
  /** Default column span for children without an explicit columns prop (e.g. 12 in grid layout) */
  defaultColumns?: number;
  /** Render only the children of one form template slot (object children only) */
  slot?: ChildSlot;
  /** Children sit in the two-column form template grid (object children only) */
  formGrid?: boolean;
  /** Group explicitly marked optional inputs in the generated admin form. */
  adminAdvanced?: boolean;
  /** Optional render callback for array items to customize rendering */
  renderItem?: (props: {
    itemData: InferResponseOutput<AnyChildrenConstrain<TKey, TUsage>>;
    index: number;
    itemFieldName: string;
    childSchema: AnyChildrenConstrain<TKey, TUsage>;
  }) => JSX.Element;
}

/**
 * MultiWidgetRenderer - Main component that routes to appropriate sub-renderer
 * Automatically detects constraint type and delegates rendering
 */
export function MultiWidgetRenderer<
  TKey extends string,
  TUsage extends FieldUsageConfig,
  TChildren extends
    | ObjectChildrenConstraint<TKey, TUsage>
    | ArrayChildConstraint<TKey, TUsage>
    | UnionObjectWidgetConfigConstrain<TKey, TUsage>
    | undefined,
>({
  childrenSchema,
  value,
  fieldName,
  discriminator,
  watchedDiscriminatorValue,
  defaultColumns,
  renderItem,
  slot,
  formGrid,
  adminAdvanced,
}: MultiWidgetRendererProps<TKey, TUsage, TChildren>): JSX.Element {
  if (!childrenSchema) {
    return <></>;
  }

  // Cast value to WidgetData for dispatch boundary - sub-renderers use runtime type guards
  // to determine the actual shape; the generic TChildren type cannot flow through.
  const widgetValue = value as WidgetData;

  // Check for union variants first
  const isUnion = isUnionVariants<TKey, TUsage>(childrenSchema);

  if (isUnion) {
    const objectValue = !Array.isArray(widgetValue)
      ? (widgetValue as Record<string, WidgetData> | null | undefined)
      : null;
    return (
      <UnionObjectRenderer
        variantSchemas={childrenSchema}
        value={objectValue}
        fieldName={fieldName}
        discriminator={discriminator}
        watchedDiscriminatorValue={watchedDiscriminatorValue}
        slot={slot}
        formGrid={formGrid}
      />
    );
  }

  // Check for array child constraint
  if (isArrayChild<TKey, TUsage>(childrenSchema)) {
    const arrayValue = Array.isArray(widgetValue)
      ? (widgetValue as WidgetData[])
      : null;
    return (
      <ArrayChildRenderer
        childSchema={childrenSchema}
        value={arrayValue}
        fieldName={fieldName}
        renderItem={renderItem as never}
      />
    );
  }

  // ObjectChildrenConstraint is a Record<string, ...>
  const objectChildren: ObjectChildrenConstraint<TKey, TUsage> = childrenSchema;
  const objectValue = !Array.isArray(widgetValue)
    ? (widgetValue as
        | {
            [
              K in keyof ObjectChildrenConstraint<TKey, TUsage>
            ]: InferResponseOutput<ObjectChildrenConstraint<TKey, TUsage>[K]>;
          }
        | null
        | undefined)
    : null;
  return (
    <ObjectChildrenRenderer
      childrenSchema={objectChildren}
      value={objectValue}
      fieldName={fieldName}
      defaultColumns={defaultColumns}
      slot={slot}
      formGrid={formGrid}
      adminAdvanced={adminAdvanced}
    />
  );
}

MultiWidgetRenderer.displayName = "MultiWidgetRenderer";
