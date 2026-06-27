# Xero API 面试问答

## C1 — 如何在查询发票前验证 Xero API 连接是否正常？

| 步骤 | 请求 | 验证目标 |
|------|------|----------|
| 1 | `GET /Organisation` | Auth token 有效，连接正常 |
| 2 | `GET /Organisation/Actions` | 应用具备发票相关权限 |
| 3 | `GET /Invoices`（`limit=1`，小分页） | 发票端点可访问 |

---

## C2 — 若 `/connections` 正常但 `GET /Invoices` 失败，该排查哪些问题？

`/connections` 所需权限可能低于 `/Invoices`。需确认 token/API key 是否具备访问发票数据的正确 scope 或角色。

重点关注 `401 Unauthorized` 或 `403 Forbidden` 响应——这两个状态码直接指向认证问题。

### 1. 权限 / Scope

检查 token 是否拥有访问 `/Invoices` 所需的权限范围。

### 2. HTTP 状态码

| 状态码 | 含义 |
|--------|------|
| `401` | token 缺失、过期或无效 |
| `403` | 已认证但无权访问该资源 |
| `404` | URL 错误（注意大小写，如 `/invoices` vs `/Invoices`） |
| `400` | 请求格式错误，可能缺少必填查询参数 |
| `500` | 该端点服务端内部错误 |

### 3. URL 与大小写

API 可能区分大小写，确认路径为 `/Invoices`、`/invoices` 还是 `/INVOICES`，并核对完整 URL 及路径前缀。

### 4. 必填参数

`GET /Invoices` 可能需要 `/connections` 不需要的查询参数，如 `?page=1`、`?status=active`、日期范围或租户/组织 ID。查阅 API 文档确认必填与可选参数。

### 5. 请求头

部分端点需要额外请求头，如 `Accept: application/json`、租户 ID header 或 API 版本 header。对比 `/connections` 与 `/Invoices` 请求发送的 header 差异。

### 6. 环境变量

若使用了 `{{baseUrl}}` 等变量，确认当前激活环境中这些变量已正确解析。

---

## C3 — 查询发票应调用哪个端点？

```
GET /api.xro/2.0/Invoices
```

---

## C4 — 如何查询单张发票？

```python
invoice = accounting_api.get_invoice(xero_tenant_id, invoice_id)
```

---

## C5 — 发票 API 返回 429 时，后端应如何处理？

### 1. 优先检查 `Retry-After` 响应头

API 可能通过 `Retry-After` 头指定等待时间（秒数或 HTTP 日期格式），重试前务必遵循该值。

### 2. 无 `Retry-After` 时使用指数退避 + 抖动（Jitter）

采用逐步增加的延迟并加入随机抖动，避免重试风暴：

| 尝试次数 | 等待时间 |
|----------|----------|
| 第 1 次  | 1s       |
| 第 2 次  | 2s       |
| 第 3 次  | 4s       |
| 第 4 次  | 8s       |

> 建议设置最大等待上限（如 30–60s）。

### 3. 仅对幂等操作重试

- **可安全重试：** `GET`（列表/读取发票）
- **谨慎重试：** `POST`/`PUT` 仅在 API 支持幂等性 key 时才重试，避免重复创建发票或重复付款。

### 4. 设置重试次数上限

不得无限重试。定义最大尝试次数（如 3–5 次）和总重试预算，耗尽后优雅降级。

### 5. 非紧急任务使用队列异步处理

将后台发票处理任务推送至消息队列（如 SQS、RabbitMQ、BullMQ），异步重试，避免阻塞 HTTP 线程引发级联故障。

### 6. 客户端主动限流

若已知 API 速率限制（如 Xero 允许 60 次/分钟），在请求发出前实施客户端限流，从根本上减少 429 的发生。

### 7. 向用户返回受控错误

对用户可见的流程，返回 `503 Service Temporarily Unavailable` 或"处理延迟"提示，而非挂起请求或将原始 429 直接透传给前端。
