# zabankcheckin（已归档）

> **状态：已止损归档（2026-12-22）**  
> 结论：众安银行（ZA Bank）原生 App 签到接口走主业务网关 `bankappgw02.za.group`，且该网关已启用 **SSL Pinning（证书绑定）**，并伴随 `appguard.za.group` 安全守护校验。Quantumult X 常规 MitM 无法解密业务请求，不建议绕过银行客户端安全校验，故停止自动化脚本开发并归档备查。

---

## 实测排查记录（2026-12-22）

### 1. 域名排查（QX Activity）

| 域名 / 地址 | 用途判定 | 备注 |
| :--- | :--- | :--- |
| `bankappgw02.za.group:443` | 银行主业务网关（含登录与签到页请求） | 实测存在 SSL Pinning |
| `appguard.za.group:443` | 客户端安全守护 / 风控检测 | 随主业务网关同步触发，禁止 MitM |
| `103.129.255.221:17088` | 直连 IP 非常规端口（长连接/私有网关） | 非标准 HTTPS，QX 无法解密 |
| `aim-abtesting-sdk.za.group:443` | A/B 实验 SDK | 非签到业务 |
| `integrate-appgw.zajourney.com:443` | 启动集成上报 | 非签到业务 |
| `bank-sbsmarket02.zainvest.group:443` / `marketpush-prd.zainvest.group:8030` | 投资行情与推送 | 非签到业务 |
| `appmon-prd.zajourney.com:443` | 客户端性能监控 / 埋点 | 非签到业务 |
| `cdn.za.group:443` / `cdn.zaticdn.com:443` | 静态资源 CDN | 非签到业务 |

### 2. MitM 实测现象

- 对 `bankappgw02.za.group` 启用 `zabank_probe.conf` + `zabank_probe.js` 后：
  - 仅无鉴权的公开校时接口 `GET /api/pub/server-time`（系统默认 `CFNetwork`）能被探针捕获；
  - 冷启动 App 登录时直接提示**网络错误、无法登录**；关闭重写/MitM 后立刻恢复正常。
- 结论：登录与业务层 HTTP 客户端校验证书指纹，QX 常规抓包路线不可行。

---

## 合规替代建议

1. **iOS 快捷指令（推荐）**：配置每日定时自动化提醒或打开众安银行 App，FaceID 解锁后手动点签到（零风控风险）。
2. **重评估前提**：仅当未来众安银行推出独立浏览器 H5 或微信公众号签到入口（不经过原生 App 证书绑定客户端）时，再考虑重新评估 QX 脚本。

---

## 仓库文件说明（仅供历史参考，请勿在 QX 中长期开启）

- `zabank_probe.js`：脱敏抓包探针脚本
- `zabank_probe.conf`：临时测试用 QX 重写配置（已停用）
