# Entity relationship diagram

```mermaid
erDiagram
  USER ||--o{ ADDRESS : has
  USER ||--o{ ORDER : places
  RESTAURANT ||--o{ FOOD : offers
  RESTAURANT ||--o{ ORDER : receives
  ORDER ||--|{ ORDER_ITEM : contains
  FOOD ||--o{ ORDER_ITEM : ordered_as
  ORDER ||--o| PAYMENT : paid_by
  ORDER ||--o| REVIEW : reviewed_with
  USER ||--o{ REVIEW : writes
  USER ||--o{ DELIVERY : fulfills
  ORDER ||--o| DELIVERY : assigned
```
