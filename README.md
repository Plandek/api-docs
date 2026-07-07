# Plandek API Docs

Docs about the usage of [Plandek API](https://api.plandek.com/graphql).

It is a [GraphQL API](https://graphql.org/), which uses JWT tokens for [authentication](./m2m.md).

The `schema.graphql` file is synced from the [nextgen](https://github.com/Plandek/nextgen) API service. Run `yarn sync-schema` after regenerating the schema in nextgen, then `yarn test` to validate the example queries.

## Development

```bash
yarn install
yarn sync-schema   # copies schema from ../nextgen/api (when available locally)
yarn test          # validates example GraphQL against schema.graphql
```

1. [Auth](./m2m.md)
2. [Explore the API using GraphQL Playground](./use-graphql-playground.md)
3. [Help with querying metrics](./query-methods-for.md)
4. [Help with Metric Input](./metric-input.md)
5. [Help with Metric Config](./metric-config.md)
6. [Help with Sprints](./available-sprints.md)
7. [Query examples with Fragments](./graphql)
