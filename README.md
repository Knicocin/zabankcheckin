# zabankcheckin

众安银行 Quantumult X 签到接口探针与脚本仓库。

## 探针脚本远程地址

```text
https://raw.githubusercontent.com/Knicocin/zabankcheckin/main/zabank_probe.js
```

## Quantumult X 临时配置

将 `<domain>` 替换为实际抓到的活动/签到域名（正则里的 `.` 需转义为 `\.`）：

```ini
[mitm]
hostname = <domain>

[rewrite_local]
^https:\/\/<domain-escaped>\/ url script-request-body https://raw.githubusercontent.com/Knicocin/zabankcheckin/main/zabank_probe.js
```
