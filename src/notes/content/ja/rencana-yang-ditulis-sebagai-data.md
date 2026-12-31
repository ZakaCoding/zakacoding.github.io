[[empat-pilar-sistem-trading|四本の柱]]を受け身の記録で終わらせないために、その枠組み全体を、標準化されたJSONのデータ構造（バージョン1.0.0）に落としこんだ。この構造化された形式なら、ClaudeのようなAIアシスタントやほかの分析ツールが、毎日のトレード計画を一貫したやり方で読み取り、検証し、評価を手伝うことができる。

おおよそ次のような形だ。値はあえて空けてある。中身は個人的なことだからだ。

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

ここが*craft*（ものづくり）の部分だ。心づもりにすぎなかったルールが、テストのあるコードのように検証できるものになる。[[empat-pilar-sistem-trading|三本目の柱の「書き出した計画」]]は、決して飽きることのないチェック役を手に入れる。
