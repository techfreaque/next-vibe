import type { CountryLanguage } from "../core/i18n/core/config";
import type { IconKey } from "../unified-ui/widgets/form-fields/icon-field/icons";
import {
  groupVisibleCategories,
  orderSubcategories,
  type SidebarTool,
} from "./admin-catalog-model";
import type {
  AdminGroup,
  CategoryDefinitionSerialized,
} from "./category-types";
import type { HelpGetResponseOutput } from "./definition";
import type { HelpT } from "./i18n";

export interface ToolNavigationLink {
  route: string;
  label: string;
  current: boolean;
}

interface ToolNavigationBranch {
  name: string;
  label: string;
  icon?: IconKey;
  current: boolean;
  containsActive: boolean;
  tools: ToolNavigationLink[];
}

interface ToolNavigationGroup {
  group: AdminGroup | undefined;
  categories: (ToolNavigationBranch & { sections: ToolNavigationBranch[] })[];
}

export function buildToolNavigation({
  summaries,
  registry,
  groupOrder,
  locale,
  t,
  shortcuts,
  activeCategory,
  activeSubCategory,
  selectedTool,
}: {
  summaries: NonNullable<HelpGetResponseOutput["webCategories"]>;
  registry: ReadonlyMap<string, CategoryDefinitionSerialized>;
  groupOrder: readonly AdminGroup[];
  locale: CountryLanguage;
  t: HelpT;
  shortcuts?: readonly SidebarTool[];
  activeCategory?: string;
  activeSubCategory?: string;
  selectedTool?: string;
}): ToolNavigationGroup[] {
  const sectionsByCategory = new Map(
    summaries.map(({ name, subCategories }) => [name, subCategories]),
  );
  const toolsByCategory = new Map<string, SidebarTool[]>();
  for (const tool of shortcuts ?? []) {
    const tools = toolsByCategory.get(tool.category) ?? [];
    tools.push(tool);
    toolsByCategory.set(tool.category, tools);
  }

  const selected = shortcuts?.find(({ route }) => route === selectedTool);
  const categoryKey = selected?.category ?? activeCategory;
  const subCategoryKey = selected ? selected.subCategory : activeSubCategory;
  const groups = groupVisibleCategories(
    summaries,
    registry,
    groupOrder,
    locale,
  );
  const normalize = (label: string): string =>
    label.normalize("NFKC").trim().toLocaleLowerCase(locale);

  return groups.map(({ group, categories }) => ({
    group,
    categories: categories.map(({ name, label, metadata }) => {
      const active = name === categoryKey;
      const tools = toolsByCategory.get(name) ?? [];
      const links = (
        subCategory: string | undefined,
        labels: string[],
      ): ToolNavigationLink[] =>
        tools
          .filter(
            (tool) => (tool.subCategory || name) === (subCategory ?? name),
          )
          .map(({ route, title }) => ({
            route,
            label: labels.some(
              (branchLabel) => normalize(title) === normalize(branchLabel),
            )
              ? t("catalog.openDestination", { title })
              : title,
            current: route === selectedTool,
          }));
      const sections = orderSubcategories(
        sectionsByCategory
          .get(name)
          ?.filter((section) => section.name !== name) ?? [],
        metadata,
        locale,
      ).map(({ name: sectionName, label: sectionLabel }) => {
        const sectionActive = active && sectionName === subCategoryKey;
        return {
          name: sectionName,
          label:
            normalize(sectionLabel) === normalize(label)
              ? t("catalog.sectionLabel", { title: sectionLabel })
              : sectionLabel,
          icon: metadata?.subcategories?.[sectionName]?.icon,
          current: sectionActive && !selectedTool,
          containsActive: sectionActive && !!selectedTool,
          tools: links(sectionName, [sectionLabel]),
        };
      });
      return {
        name,
        label,
        icon: metadata?.icon,
        current: active && !subCategoryKey && !selectedTool,
        containsActive: active && (!!subCategoryKey || !!selectedTool),
        sections,
        tools: links(undefined, [
          label,
          ...sections.map((section) => section.label),
        ]),
      };
    }),
  }));
}
