So that [[empat-pilar-sistem-trading|the four pillars]] don’t stay passive notes, the whole framework was translated into a standardised JSON data structure (version 1.0.0). With a structured format, an AI assistant such as Claude, or another analysis tool, can read, validate and help review the daily trading plan consistently.

It looks roughly like this. The values are left empty on purpose, because what goes in them is private.

```
{
  "tradingPlan": {
    "profile": { … },
    "riskManagement": {
      "stopLossRange": "…",
      "takeProfitRange": "…"
    },
    "allocation": [
      { "platform": "…", "instrument": "…",
        "allocationPercent": … }
    ],
    "executionRules": { … }
  }
}
```

This is where the *craft* comes in: rules that were only intentions become something that can be checked, like code that has tests. [[empat-pilar-sistem-trading|The written plan from the third pillar]] gets a checker that never tires.
