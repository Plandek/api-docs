# Available Sprints

Query to get the list of sprints available for a data set.

Can be used to see which values of [`sprintKey`](./metric-input.md#sprintkey) are valid.

```graphql
query ($clientKey: KeyString!, $dataSetKey: KeyString!) {
  availableSprintsForDataSet(clientKey: $clientKey, dataSetKey: $dataSetKey) {
    sprintKey
    sprintLabel
    sprintDateRangeField
    dateRange {
      from
      to
    }
    rawStartDate
    rawEndDate
    rawCompletedDate
  }
}
```

variables:

```json
{
  "clientKey": "plandek",
  "dataSetKey": "all"
}
```

To scope sprints by entity filters, use `currentSprint`, `lastSprint`, or `sprintForFilters` with a full [`FiltersInput`](./metric-input.md#filters) instead.
