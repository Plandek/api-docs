# Queries and Fragments

In this folder we have a collection of example queries and fragments, to help start the Plandek API exploration.

- [queryMethods query](./query-methods-for.graphql), explained in [the queryMethods document](../query-methods-for.md#querymethodsformetrickey)
- [facets example query](./facets.graphql), explained in [the Facets section of the queryMethods document](../query-methods-for.md#facets-methods)
- [metric config / facets query](./metric-config.graphql), explained in [its document](../metric-config.md)
- [available sprints query](./available-sprints.graphql), explained in [its document](../available-sprints.md)
- [metricDashboard query](./metric-dashboard-query.graphql), which returns dashboard card metadata
- [dashboardCard query](./metric-card-query.graphql), similar to metricDashboard but for a specific card
- [combinedResponseForMetricCard query](./combined-metric-card-query.graphql), which returns chart and summary data for a card as rendered in the UI
- [genericMetricResponse query](./generic-metric-query.graphql), for metric data without dashboard context

# Fragments

We have a collection of fragments in several files in the [the fragments folder](./fragments). Be sure to include them in your requests if they are used in the graphql queries!
