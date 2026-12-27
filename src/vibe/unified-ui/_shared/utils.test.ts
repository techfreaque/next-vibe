/**
 * Tests for extractSchemaDefaults utility function
 *
 * These tests verify that default values are correctly extracted from Zod schemas
 * for form initialization in the unified interface system.
 */

import { describe, expect, it } from "bun:test";
import { z } from "zod";

import creditHistoryDefinition from "@/credits/history/definition";
import productUpdateDefinition from "@/products/catalog/[productId]/update/definition";

import { filterUserPermissionRoles } from "../../identity/roles/enum";
import type { EndpointLogger } from "../../logger/types";
import { Platform } from "../../platforms/platforms";
import { extractSchemaDefaults, generateFormSchema } from "./utils";

const noopLogger: EndpointLogger = {
  info: () => undefined,
  error: () => undefined,
  warn: () => undefined,
  vibe: () => undefined,
  debug: () => undefined,
  isDebugEnabled: false,
};

describe("extractSchemaDefaults", () => {
  it("uses the default pagination when the request omits the group", () => {
    const endpoint = creditHistoryDefinition.GET;
    const parsed = endpoint.requestSchema.parse({});
    expect(parsed.paginationInfo).toEqual({ page: 1, limit: 50 });
    expect(
      endpoint.requestSchema.parse({ paginationInfo: { page: 3 } })
        .paginationInfo,
    ).toEqual({ page: 3, limit: 50 });
    expect(
      extractSchemaDefaults(endpoint.formSchema, noopLogger),
    ).toMatchObject({
      paginationInfo: { page: 1, limit: 50 },
    });
  });
  describe("ZodDefault handling", () => {
    it("extracts default value from a string field with default", () => {
      const schema = z.string().default("hello");
      const result = extractSchemaDefaults(schema, noopLogger);
      expect(result).toBe("hello");
    });

    it("extracts default value from a number field with default", () => {
      const schema = z.coerce.number().default(42);
      const result = extractSchemaDefaults(schema, noopLogger);
      expect(result).toBe(42);
    });

    it("extracts default value from a boolean field with default", () => {
      const schema = z.boolean().default(true);
      const result = extractSchemaDefaults(schema, noopLogger);
      expect(result).toBe(true);
    });

    it("extracts default value from an enum field with default", () => {
      const schema = z.enum(["asc", "desc"]).default("desc");
      const result = extractSchemaDefaults(schema, noopLogger);
      expect(result).toBe("desc");
    });

    it("extracts default value from a enum field with default", () => {
      enum SortOrder {
        ASC = "asc",
        DESC = "desc",
      }
      const schema = z.enum(SortOrder).default(SortOrder.DESC);
      const result = extractSchemaDefaults(schema, noopLogger);
      expect(result).toBe(SortOrder.DESC);
    });
  });

  describe("ZodObject handling", () => {
    it("returns empty object for object with no defaults", () => {
      const schema = z.object({
        name: z.string(),
        age: z.coerce.number(),
      });
      const result = extractSchemaDefaults(schema, noopLogger);
      expect(result).toEqual({});
    });

    it("extracts defaults from object with some fields having defaults", () => {
      const schema = z.object({
        name: z.string(),
        age: z.coerce.number().default(18),
        active: z.boolean().default(true),
      });
      const result = extractSchemaDefaults(schema, noopLogger);
      expect(result).toEqual({
        age: 18,
        active: true,
      });
    });

    it("extracts defaults from nested objects", () => {
      const schema = z.object({
        user: z.object({
          name: z.string(),
          settings: z.object({
            theme: z.string().default("dark"),
            notifications: z.boolean().default(true),
          }),
        }),
      });
      const result = extractSchemaDefaults(schema, noopLogger);
      expect(result).toEqual({
        user: {
          settings: {
            theme: "dark",
            notifications: true,
          },
        },
      });
    });

    it("handles deeply nested defaults (like sortingOptions pattern)", () => {
      const schema = z.object({
        sortingOptions: z.object({
          sortBy: z.string().optional().default("createdAt"),
          sortOrder: z.enum(["asc", "desc"]).optional().default("desc"),
        }),
        paginationInfo: z.object({
          page: z.coerce.number().optional().default(1),
          limit: z.coerce.number().optional().default(20),
        }),
      });
      const result = extractSchemaDefaults(schema, noopLogger);
      expect(result).toEqual({
        sortingOptions: {
          sortBy: "createdAt",
          sortOrder: "desc",
        },
        paginationInfo: {
          page: 1,
          limit: 20,
        },
      });
    });
  });

  describe("ZodOptional handling", () => {
    it("extracts default from optional field with default", () => {
      const schema = z.string().optional().default("default value");
      const result = extractSchemaDefaults(schema, noopLogger);
      expect(result).toBe("default value");
    });

    it("returns undefined for optional field without default", () => {
      const schema = z.string().optional();
      const result = extractSchemaDefaults(schema, noopLogger);
      expect(result).toBeUndefined();
    });

    it("extracts defaults through optional object wrapper", () => {
      const schema = z.object({
        filter: z
          .object({
            status: z.string().default("active"),
          })
          .optional(),
      });
      const result = extractSchemaDefaults(schema, noopLogger);
      expect(result).toEqual({
        filter: {
          status: "active",
        },
      });
    });
  });

  describe("ZodNullable handling", () => {
    it("extracts default from nullable field with default", () => {
      const schema = z.string().nullable().default("default value");
      const result = extractSchemaDefaults(schema, noopLogger);
      expect(result).toBe("default value");
    });

    it("returns undefined for nullable field without default", () => {
      const schema = z.string().nullable();
      const result = extractSchemaDefaults(schema, noopLogger);
      expect(result).toBeUndefined();
    });

    it("extracts defaults through nullable wrapper in object", () => {
      const schema = z.object({
        maybeValue: z.coerce.number().nullable().default(100),
      });
      const result = extractSchemaDefaults(schema, noopLogger);
      expect(result).toEqual({
        maybeValue: 100,
      });
    });
  });

  describe("ZodArray handling", () => {
    it("returns undefined for array without default", () => {
      const schema = z.array(z.string());
      const result = extractSchemaDefaults(schema, noopLogger);
      expect(result).toBeUndefined();
    });

    it("extracts default array value", () => {
      const schema = z.array(z.string()).default(["a", "b"]);
      const result = extractSchemaDefaults(schema, noopLogger);
      expect(result).toEqual(["a", "b"]);
    });
  });

  describe("Complex schema patterns (real-world use cases)", () => {
    it("handles leads list endpoint-like schema", () => {
      enum LeadSortField {
        CREATED_AT = "createdAt",
        BUSINESS_NAME = "businessName",
      }
      const SortOrder = ["asc", "desc"] as const;

      const schema = z.object({
        statusFilters: z
          .object({
            search: z.string().optional(),
            status: z.array(z.string()).optional(),
          })
          .nullable()
          .optional(),
        sortingOptions: z.object({
          sortBy: z
            .enum(LeadSortField)
            .optional()
            .default(LeadSortField.CREATED_AT),
          sortOrder: z.enum(SortOrder).optional().default("desc"),
        }),
        paginationInfo: z.object({
          page: z.coerce.number().optional().default(1),
          limit: z.coerce.number().optional().default(20),
        }),
      });

      const result = extractSchemaDefaults(schema, noopLogger);
      expect(result).toEqual({
        statusFilters: {},
        sortingOptions: {
          sortBy: LeadSortField.CREATED_AT,
          sortOrder: "desc",
        },
        paginationInfo: {
          page: 1,
          limit: 20,
        },
      });
    });

    it("handles schema with mixed required and optional fields", () => {
      const schema = z.object({
        required: z.string(), // no default
        withDefault: z.string().default("has default"),
        optionalNoDefault: z.string().optional(),
        optionalWithDefault: z.string().optional().default("optional default"),
        nested: z.object({
          deep: z.object({
            value: z.coerce.number().default(999),
          }),
        }),
      });

      const result = extractSchemaDefaults(schema, noopLogger);
      expect(result).toEqual({
        withDefault: "has default",
        optionalWithDefault: "optional default",
        nested: {
          deep: {
            value: 999,
          },
        },
      });
    });
  });

  describe("Edge cases", () => {
    it("handles empty object schema", () => {
      const schema = z.object({});
      const result = extractSchemaDefaults(schema, noopLogger);
      expect(result).toEqual({});
    });

    it("handles primitive schemas without defaults", () => {
      expect(extractSchemaDefaults(z.string(), noopLogger)).toBeUndefined();
      expect(
        extractSchemaDefaults(z.coerce.number(), noopLogger),
      ).toBeUndefined();
      expect(extractSchemaDefaults(z.boolean(), noopLogger)).toBeUndefined();
    });

    it("returns empty values for primitives when forFormInit is true", () => {
      const stringResult = extractSchemaDefaults<string>(
        z.string(),
        noopLogger,
        "",
        true,
      );
      expect(stringResult).toBe("");

      const numberResult = extractSchemaDefaults<number>(
        z.coerce.number(),
        noopLogger,
        "",
        true,
      );
      expect(numberResult).toBeUndefined();
      expect(
        extractSchemaDefaults(z.number().default(0), noopLogger, "", true),
      ).toBe(0);

      const booleanResult = extractSchemaDefaults<boolean>(
        z.boolean(),
        noopLogger,
        "",
        true,
      );
      expect(booleanResult).toBe(false);

      const arrayResult = extractSchemaDefaults<string[]>(
        z.array(z.string()),
        noopLogger,
        "",
        true,
      );
      expect(arrayResult).toEqual([]);
    });

    it("returns empty values for transformed string when forFormInit is true", () => {
      const schema = z.string().transform((x) => x.toLowerCase());
      const result = extractSchemaDefaults<string>(
        schema,
        noopLogger,
        "",
        true,
      );
      expect(result).toBe("");
    });

    it("handles nested objects with forFormInit", () => {
      const schema = z.object({
        email: z
          .string()
          .email()
          .transform((x) => x.toLowerCase()),
        password: z.string().min(1),
        rememberMe: z.boolean().optional().default(false),
      });
      const result = extractSchemaDefaults(schema, noopLogger, "", true);
      expect(result).toEqual({
        email: "",
        password: "",
        rememberMe: false,
      });
    });

    it("handles null default value", () => {
      const schema = z.string().nullable().default(null);
      const result = extractSchemaDefaults(schema, noopLogger);
      expect(result).toBeNull();
    });

    it("handles object default value that overrides inner defaults", () => {
      const schema = z
        .object({
          a: z.string().default("inner-a"),
          b: z.coerce.number().default(10),
        })
        .default({ a: "outer-a", b: 20 });

      const result = extractSchemaDefaults(schema, noopLogger);
      // The outer default should be merged with inner defaults
      // Outer default takes precedence
      expect(result).toEqual({
        a: "outer-a",
        b: 20,
      });
    });

    it("handles coerced types with defaults", () => {
      const schema = z.object({
        page: z.coerce.number().default(1),
        limit: z.coerce.number().default(20),
        enabled: z.coerce.boolean().default(true),
      });

      const result = extractSchemaDefaults(schema, noopLogger);
      expect(result).toEqual({
        page: 1,
        limit: 20,
        enabled: true,
      });
    });
  });

  describe("Logger integration", () => {
    it("handles invalid schema gracefully", () => {
      // Create a mock schema that will cause hasZodDef to return false
      const badSchema = {
        _def: null,
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
      } as any as z.ZodTypeAny;

      // Should return undefined without throwing
      const result = extractSchemaDefaults(badSchema, noopLogger);
      expect(result).toBeUndefined();
    });

    it("works without logger", () => {
      const schema = z.object({
        value: z.string().default("test"),
      });

      // No logger passed - should not throw
      const result = extractSchemaDefaults(schema, noopLogger);
      expect(result).toEqual({ value: "test" });
    });

    it("works with logger", () => {
      const schema = z.object({
        value: z.string().default("test"),
      });

      /* eslint-disable @typescript-eslint/no-empty-function */
      const mockLogger = {
        error: (): void => {},
        info: (): void => {},
        warn: (): void => {},
        debug: (): void => {},
        vibe: (): void => {},
        isDebugEnabled: false,
      };
      /* eslint-enable @typescript-eslint/no-empty-function */

      const result = extractSchemaDefaults(schema, mockLogger);
      expect(result).toEqual({ value: "test" });
    });
  });
});

describe("generateFormSchema", () => {
  it("merges request-data and url-path-param fields into one ZodObject", () => {
    // PATCH products/catalog/[productId]/update has `productId` as a url-path-param
    // field and request-data fields (name, etc.). The form must hold both.
    const formSchema = generateFormSchema(
      productUpdateDefinition.PATCH.fields,
      filterUserPermissionRoles(productUpdateDefinition.PATCH.allowedRoles),
      Platform.NEXT_API,
    );
    expect(formSchema).toBeInstanceOf(z.ZodObject);

    const keys = Object.keys(formSchema.shape);
    // url-path-param field (top-level) is present in the form schema
    expect(keys).toContain("productId");
    // request-data fields are present too (this endpoint nests them under `fields`)
    expect(keys).toContain("fields");

    // The merged schema validates a flat object carrying BOTH buckets — the
    // url-path-param productId AND the nested request-data fields object.
    const parsed = formSchema.safeParse({
      productId: "123e4567-e89b-12d3-a456-426614174000",
      fields: { name: "Renamed product" },
    });
    expect(parsed.success).toBe(true);
  });

  it("matches the endpoint's stored formSchema", () => {
    // The definition factory builds formSchema via generateFormSchema, so the
    // stored schema must expose the same merged shape.
    const storedKeys = Object.keys(
      productUpdateDefinition.PATCH.formSchema.shape,
    ).toSorted();
    const regeneratedKeys = Object.keys(
      generateFormSchema(
        productUpdateDefinition.PATCH.fields,
        filterUserPermissionRoles(productUpdateDefinition.PATCH.allowedRoles),
        Platform.NEXT_API,
      ).shape,
    ).toSorted();
    expect(storedKeys).toEqual(regeneratedKeys);
    // Sanity: it actually contains the url-path-param key.
    expect(storedKeys).toContain("productId");
  });
});
