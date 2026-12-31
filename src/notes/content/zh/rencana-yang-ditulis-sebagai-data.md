为了不让[[empat-pilar-sistem-trading|四根支柱]]停留在被动的笔记上，整个框架被转写成一套标准化的 JSON 数据结构（版本 1.0.0）。有了这种结构化格式，AI 助手，比如 Claude 或其他分析工具，就能始终如一地读取、验证并协助评估每天的交易计划。

它大致是这个样子。数值特意留空，因为具体内容是私事。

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

这就是其中*手艺*（craft）的部分：原本只停留在意图上的规则，变成了可以检查的东西，就像有测试的代码。[[empat-pilar-sistem-trading|第三根支柱里的书面计划]]有了一个永不厌倦的检查者。
