import { readFileSync, readdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { buildSchema, parse, validate, visit } from "graphql";
import { describe, expect, it } from "vitest";

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const schemaPath = join(repoRoot, "schema.graphql");
const graphqlDir = join(repoRoot, "graphql");

function collectGraphqlFiles(dir) {
  const entries = readdirSync(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const fullPath = join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...collectGraphqlFiles(fullPath));
    } else if (entry.name.endsWith(".graphql")) {
      files.push(fullPath);
    }
  }
  return files;
}

function loadAllFragments() {
  const files = collectGraphqlFiles(join(graphqlDir, "fragments"));
  const fragmentMap = new Map();

  for (const file of files) {
    const source = readFileSync(file, "utf8");
    const doc = parse(source);
    for (const def of doc.definitions) {
      if (def.kind === "FragmentDefinition") {
        fragmentMap.set(def.name.value, def);
      }
    }
  }

  return fragmentMap;
}

function collectFragmentDependencies(fragmentName, fragmentMap, collected = new Set()) {
  if (collected.has(fragmentName)) {
    return collected;
  }
  const fragment = fragmentMap.get(fragmentName);
  if (!fragment) {
    return collected;
  }
  collected.add(fragmentName);
  visit(fragment, {
    FragmentSpread(node) {
      collectFragmentDependencies(node.name.value, fragmentMap, collected);
    },
  });
  return collected;
}

function documentForOperation(operationSource, fragmentMap) {
  const operationDoc = parse(operationSource);
  const neededFragments = new Set();

  visit(operationDoc, {
    FragmentSpread(node) {
      collectFragmentDependencies(node.name.value, fragmentMap, neededFragments);
    },
  });

  return {
    kind: "Document",
    definitions: [
      ...operationDoc.definitions,
      ...[...neededFragments].map((name) => fragmentMap.get(name)).filter(Boolean),
    ],
  };
}

function loadOperations() {
  const files = collectGraphqlFiles(graphqlDir).filter(
    (file) => !file.includes(`${graphqlDir}/fragments/`),
  );
  const operations = [];

  for (const file of files) {
    const source = readFileSync(file, "utf8");
    const doc = parse(source);
    const hasOperation = doc.definitions.some(
      (def) => def.kind === "OperationDefinition",
    );
    if (hasOperation) {
      operations.push({ file, source });
    }
  }

  return operations;
}

function queryRootFieldNames(schema) {
  const queryType = schema.getQueryType();
  if (!queryType) {
    return new Set();
  }
  return new Set(Object.keys(queryType.getFields()));
}

describe("api-docs accuracy", () => {
  const schemaSource = readFileSync(schemaPath, "utf8");
  const schema = buildSchema(schemaSource);
  const queryFields = queryRootFieldNames(schema);

  it("schema includes documented public query entry points", () => {
    expect(queryFields.has("queryMethodsFor")).toBe(true);
    expect(queryFields.has("genericMetricResponse")).toBe(true);
    expect(queryFields.has("commitsMetric")).toBe(true);
    expect(queryFields.has("commitsMetricFacets")).toBe(true);
    expect(queryFields.has("commitsMetricDetails")).toBe(true);
    expect(queryFields.has("availableSprintsForDataSet")).toBe(true);
    expect(queryFields.has("metricDashboard")).toBe(true);
    expect(queryFields.has("dashboardCard")).toBe(true);
    expect(queryFields.has("combinedResponseForMetricCard")).toBe(true);
  });

  it("schema no longer exposes removed entry points from old docs", () => {
    expect(queryFields.has("metricConfig")).toBe(false);
    expect(queryFields.has("metricCard")).toBe(false);
    expect(queryFields.has("availableSprints")).toBe(false);
  });

  it("FiltersInput requires sprintRulesOverride and filter lists", () => {
    const filtersInput = schema.getType("FiltersInput");
    expect(filtersInput?.astNode?.kind).toBe("InputObjectTypeDefinition");
    const fieldNames = new Map(
      filtersInput.astNode.fields.map((field) => [field.name.value, field]),
    );
    expect(fieldNames.get("sprintRulesOverride")?.type.kind).toBe("NonNullType");
    expect(fieldNames.get("multiFilters")?.type.kind).toBe("NonNullType");
    expect(fieldNames.get("boolFilters")?.type.kind).toBe("NonNullType");
    expect(fieldNames.get("rangeFilters")?.type.kind).toBe("NonNullType");
    expect(fieldNames.has("sprintDateRangeFieldOverride")).toBe(false);
  });

  it("metric query inputs require overrideFilters", () => {
    for (const inputName of [
      "CommitsMetricInput",
      "CommitsMetricDetailInput",
      "CommitsMetricFacetsInput",
      "GenericMetricInput",
    ]) {
      const inputType = schema.getType(inputName);
      const overrideField = inputType?.astNode?.fields?.find(
        (field) => field.name.value === "overrideFilters",
      );
      expect(overrideField?.type.kind, `${inputName}.overrideFilters`).toBe(
        "NonNullType",
      );
    }
  });

  it("all example GraphQL operations validate against schema.graphql", () => {
    const operations = loadOperations();
    const fragmentMap = loadAllFragments();
    const errors = [];

    for (const { file, source } of operations) {
      const document = documentForOperation(source, fragmentMap);
      const validationErrors = validate(schema, document);
      if (validationErrors.length > 0) {
        errors.push(
          `${file}:\n${validationErrors.map((error) => `  - ${error.message}`).join("\n")}`,
        );
      }
    }

    expect(errors, errors.join("\n\n")).toEqual([]);
  });

  it("GenericMetricResponse documents current metric response fields", () => {
    const responseType = schema.getType("GenericMetricResponse");
    const fieldNames = new Set(
      responseType.getFields ? Object.keys(responseType.getFields()) : [],
    );
    expect(fieldNames.has("codeCycleTimeByStage")).toBe(true);
    expect(fieldNames.has("ticketHotspotsMetric")).toBe(true);
    expect(fieldNames.has("codeCycleTimeByStatus")).toBe(false);
    expect(fieldNames.has("ticketCommitHotspotsMetric")).toBe(false);
    expect(fieldNames.has("sprintValuePerTeamSizeMetric")).toBe(false);
  });

  it("OverrideFilters fragment selects only schema fields", () => {
    const overrideFilters = schema.getType("OverrideFilters");
    const allowed = new Set(Object.keys(overrideFilters.getFields()));
    const fragmentSource = readFileSync(
      join(graphqlDir, "fragments/override-filters.graphql"),
      "utf8",
    );
    const fragment = parse(fragmentSource).definitions.find(
      (def) => def.kind === "FragmentDefinition" && def.name.value === "OverrideFilters",
    );
    const selectedFields = fragment.selectionSet.selections
      .filter((selection) => selection.kind === "Field")
      .map((selection) => selection.name.value);

    const unexpected = selectedFields.filter((name) => !allowed.has(name));
    expect(unexpected, `Unknown OverrideFilters fields: ${unexpected.join(", ")}`).toEqual(
      [],
    );
  });
});
