# Metric Config

The former `metricConfig` query has been removed. Use the approaches below instead.

## Filter configs (`facetConfigs`)

Use the [Facets method](./query-methods-for.md#facets-methods) for the metric (discover it via [`queryMethodsFor`](./query-methods-for.md)). It returns `FilterConfigWithFacets`, which includes the filter config metadata and available facet values.

Example for commits:

```graphql
query ($input: CommitsMetricFacetsInput!) {
  commitsMetricFacets(input: $input) {
    filterConfig {
      key
      label
      valueType
      filterType
    }
    values {
      count
      key
      label
    }
  }
}
```

variables

```json
{
  "input": {
    "metricKey": "COMMITS_COUNT",
    "overrideFilters": {},
    "filters": {
      "clientKey": "plandek",
      "dataSetKey": "all",
      "dateRange": {
        "from": "2020-02-01",
        "to": "2020-02-10"
      },
      "percentileRange": {
        "from": 0,
        "to": 100
      },
      "sprintRulesOverride": {},
      "multiFilters": [],
      "boolFilters": [],
      "rangeFilters": []
    }
  }
}
```

## Breakdown configs

When working with dashboard cards, load `enabledBreakdownConfigs` from the card's `metricCard` field via [`dashboardCard`](./graphql/metric-card-query.graphql) or [`metricDashboard`](./graphql/metric-dashboard-query.graphql).

For direct metric queries, valid breakdown keys are the same `FilterConfig.key` values exposed as breakdown options for that metric in the UI.

## valueType

Describes what the value is. Modelled by the enum `FilterValueType` in the GraphQL schema, which contains documentation for each value.

The relevant ones are the valueTypes that determines that these are entities, and should be used as an [`entitySetRefinement`](./metric-input.md#entitysetrefinement) instead of a [`multiFilter`](./metric-input.md#multifilters).

They are:

- `BOARD`: `boardsKeySet`
- `BUILD_PIPELINE`: `buildPipelinesKeySet`
- `CI_PIPELINE`: `ciPipelinesKeySet`
- `MONITORED_SERVICE`: `monitoredServicesKeySet`
- `PERSON`: `peopleKeySet`
- `REPOSITORY`: `repositoriesKeySet`
- `SONARCLOUD_PROJECT`: `sonarcloudProjectsKeySet`

We also have the `SPRINT` valueType which determines that the values are [sprintKeys](./metric-input.md#sprintkey).

## filterType

Describes how the filter can be used in the [metric input](./metric-input.md#filters).

Modelled by the enum `FilterType` in the GraphQL schema, which contains documentation for each value.

The most relevant ones are:

- `MULTI`: means that it can be used as a [`multiFilter`](./metric-input.md#multifilters)
- `BOOL`: means that it can be used as a [`boolFilter`](./metric-input.md#boolfilters)
- `RANGE`: means that it can be used as a [`rangeFilter`](./metric-input.md#rangefilters)
