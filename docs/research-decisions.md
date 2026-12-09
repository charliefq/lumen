# How Lumen handles research evidence

Open the local demo and select **Evidence**. Each card explains whether the public demo can display a fact and what to verify next. **Company** and **Ask** use the same decision rules.

## Decision tree

```mermaid
flowchart TD
    A["Select a financial field"] --> B{"Finite value in snapshot?"}
    B -- No --> C["N/A · Check the original statement"]
    B -- Yes --> D{"Source unit present?"}
    D -- No --> E["N/A · Confirm unit and scale"]
    D -- Yes --> F{"Reporting period present?"}
    F -- No --> G["N/A · Confirm reporting period"]
    F -- Yes --> H["Show fact with unit and period"]
    H --> I["Review original source and limitations"]
```

A displayed fact has the required fields in the snapshot. The source disclosures still matter when interpreting it.

## Worked cases and expected effects

| Evidence | What the demo does | Expected effect | How to check |
| --- | --- | --- | --- |
| The MSFT revenue snapshot records USD and the annual period ended 2026-06-30. | Shows **331,839,000,000 USD** as a snapshot fact. | Readers can verify the amount and period in the annual filing. | Choose **MSFT → Evidence → Revenue**, then open the filing under **Sources**. |
| Free cash flow has no directly mapped SEC fact in this snapshot. | Shows **Value missing** and withholds the number. | Readers can see the missing evidence before using the field. | Choose **MSFT → Evidence → Free cash flow**. |
| A retained snapshot includes a reported weighted-average share count with its unit and period. | Shows the count with its original basis. | The reader can distinguish a period-average share count from an unlabeled count. | Choose **MSFT → Evidence → Diluted weighted average shares**. |
| A zero is present with a unit and period. | Displays the zero as a snapshot fact. | A source-reported zero remains distinct from missing data. | The evidence unit test covers this case. |

These are expected workflow effects. Reader comprehension and completion time have yet to be measured.

## From source to research note

```mermaid
flowchart LR
    A["Dated source snapshot"] --> B["Validate the symbol and reporting period"]
    B --> C["Project typed facts and provenance"]
    C --> D["Apply evidence rules"]
    D --> E["Company, Evidence, and Ask"]
    C --> F["Sources · capture time and limitations"]
    E --> G["Thesis note in browser session"]
    F --> G
```

**A usability check** — Ask a reader to explain why the MSFT free cash flow figure is withheld and identify what they would check next. Record whether the reader finds the correct reason and source without help.
