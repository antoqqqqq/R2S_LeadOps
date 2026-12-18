# R2S LeadOps - Backend API Contract

Base URL:

```text
/api/v1
```

## Authentication

Gửi JWT cho các endpoint yêu cầu đăng nhập:

```http
Authorization: Bearer <token>
Content-Type: application/json
```

## Response chung

Các API authentication, dashboard và một số API khác dùng `ApiResponse<T>`:

```json
{
  "success": true,
  "code": "SUCCESS",
  "message": "Success",
  "data": {},
  "errors": null
}
```

`data` và `errors` có thể là `null`.

## Enum

### `UserRole`

```text
ADMIN
MANAGER
STAFF
```

### `UserStatus`

```text
ACTIVE
LOCKED
```

### `LeadStage`

```text
NEW
NURTURE
WARM
HOT
SALE
WON
LOST
```

### `LeadSourceEnum`

```text
FACEBOOK
INSTAGRAM
LANDING_PAGE
GOOGLE_FORM
ZALO
WEBSITE
REFERRAL
OTHER
```

---

# 1. Authentication

## POST `/auth/register`

Đăng ký tài khoản. Không cần JWT.

### Request DTO: `RegisterRequest`

```json
{
  "fullName": "Nguyen Van A",
  "email": "a@example.com",
  "password": "123456"
}
```

Validation:

| Field | Rule |
|---|---|
| `fullName` | Bắt buộc, 2-100 ký tự |
| `email` | Bắt buộc, đúng định dạng email |
| `password` | Bắt buộc, tối thiểu 6 ký tự |

### Response DTO: `ApiResponse<AuthResponse>`

```json
{
  "success": true,
  "code": "SUCCESS",
  "message": "Registration successful",
  "data": {
    "token": "eyJ...",
    "tokenType": "Bearer",
    "refreshToken": "opaque-random-token"
  }
}
```

Tài khoản mới mặc định có role `STAFF` và status `ACTIVE`.

## POST `/auth/login`

Đăng nhập. Không cần JWT.

### Request DTO: `LoginRequest`

```json
{
  "email": "a@example.com",
  "password": "123456"
}
```

### Response DTO: `ApiResponse<AuthResponse>`

```json
{
  "success": true,
  "code": "SUCCESS",
  "message": "Login successful",
  "data": {
    "token": "eyJ...",
    "tokenType": "Bearer",
    "refreshToken": "opaque-random-token"
  }
}
```

## POST `/auth/logout`

Thu hồi JWT hiện tại. Sau khi logout, token này không thể dùng cho các request tiếp theo.

### Headers

```http
Authorization: Bearer <token>
```

Không có request body.

### Response DTO: `ApiResponse<Void>`

```json
{
  "success": true,
  "code": "SUCCESS",
  "message": "Logout successful",
  "data": null
}
```

## GET `/auth/me`

Lấy thông tin user đang đăng nhập.

Yêu cầu JWT.

### Response DTO: `ApiResponse<UserResponse>`

```json
{
  "success": true,
  "code": "SUCCESS",
  "message": "User information retrieved successfully",
  "data": {
    "id": 1,
    "fullName": "Nguyen Van A",
    "email": "a@example.com",
    "role": "STAFF",
    "status": "ACTIVE",
    "createdAt": "2026-11-20T04:00:00+07:00",
    "updatedAt": "2026-11-20T04:00:00+07:00"
  }
}
```

## POST `/auth/forgot-password`

Yêu cầu gửi liên kết đặt lại mật khẩu.

### Request DTO: `ForgotPasswordRequest`

Email tài khoản cần đặt lại mật khẩu:

```json
{ "email": "a@example.com" }
```

### Response DTO: `ApiResponse<Void>`

```json
{
  "success": true,
  "code": "SUCCESS",
  "message": "Password reset link has been sent",
  "data": null
}
```

API lưu hash của token đặt lại (một lần, hết hạn sau 30 phút) và gửi liên kết
qua SMTP. Cấu hình `SMTP_HOST`, `SMTP_PORT`, `SMTP_USERNAME`, `SMTP_PASSWORD`,
`MAIL_FROM` và `PASSWORD_RESET_BASE_URL`.

## POST `/auth/change-password`

Yêu cầu JWT.

### Request DTO: `ChangePasswordRequest`

```json
{
  "oldPassword": "123456",
  "newPassword": "65432178"
}
```

### Response DTO: `ApiResponse<Void>`

```json
{
  "success": true,
  "code": "SUCCESS",
  "message": "Password changed successfully",
  "data": null
}
```

---

# 2. Admin users

Tất cả endpoint trong nhóm này yêu cầu JWT.

## GET `/admin/users`

Lấy danh sách user phân trang và lọc.

Quyền: `ADMIN` hoặc `MANAGER`.

### Query parameters

| Parameter | Kiểu | Mặc định | Giá trị |
|---|---|---|---|
| `page` | integer | `0` | Số trang bắt đầu từ 0 |
| `size` | integer | `20` | Số phần tử mỗi trang |
| `role` | `UserRole` | Không | `ADMIN`, `MANAGER`, `STAFF` |
| `status` | `UserStatus` | Không | `ACTIVE`, `LOCKED` |
| `search` | string | Không | Tìm theo tên hoặc email |

Example:

```http
GET /api/v1/admin/users?page=0&size=20&role=STAFF&status=ACTIVE&search=nguyen
```

### Response DTO: `PageResponse<List<UserResponse>>`

```json
{
  "content": [
    {
      "id": 1,
      "fullName": "Nguyen Van A",
      "email": "a@example.com",
      "role": "STAFF",
      "status": "ACTIVE",
      "createdAt": "2026-11-20T04:00:00+07:00",
      "updatedAt": "2026-11-20T04:00:00+07:00"
    }
  ],
  "page": 0,
  "size": 20,
  "totalElements": 1,
  "totalPages": 1,
  "first": true,
  "last": true
}
```

## GET `/admin/users/{userId}`

Lấy chi tiết một user.

Quyền: `ADMIN` hoặc `MANAGER`.

### Response DTO: `UserResponse`

```json
{
  "id": 1,
  "fullName": "Nguyen Van A",
  "email": "a@example.com",
  "role": "STAFF",
  "status": "ACTIVE",
  "createdAt": "2026-11-20T04:00:00+07:00",
  "updatedAt": "2026-11-20T04:00:00+07:00"
}
```

## PUT `/admin/users/{userId}/lock`

Khóa user.

Quyền: `ADMIN`. Không có request body.

### Response DTO: `UserResponse`

## PUT `/admin/users/{userId}/unlock`

Mở khóa user.

Quyền: `ADMIN`. Không có request body.

### Response DTO: `UserResponse`

## PUT `/admin/users/{userId}/reset-password`

Admin đặt lại mật khẩu cho user.

Quyền: `ADMIN`.

### Request DTO: `AdminResetPasswordRequest`

```json
{
  "newPassword": "654321"
}
```

### Response

HTTP `204 No Content`. Không có response body.

## GET `/admin/users/{userId}/leads`

Lấy lead thuộc một user cụ thể.

Quyền: `ADMIN` hoặc `MANAGER`.

### Query parameters

| Parameter | Kiểu | Mặc định | Giá trị |
|---|---|---|---|
| `page` | integer | `0` | Số trang bắt đầu từ 0 |
| `size` | integer | `20` | Số phần tử mỗi trang |
| `stage` | `LeadStage` | Không | Xem enum `LeadStage` |
| `source` | `LeadSourceEnum` | Không | Xem enum `LeadSourceEnum` |
| `search` | string | Không | Tìm theo thông tin lead |

Example:

```http
GET /api/v1/admin/users/1/leads?page=0&size=20&stage=HOT&source=FACEBOOK&search=nguyen
```

### Response DTO: `PageResponse<List<LeadResponse>>`

```json
{
  "content": [],
  "page": 0,
  "size": 20,
  "totalElements": 0,
  "totalPages": 0,
  "first": true,
  "last": true
}
```

---

# 3. Dashboard

Tất cả endpoint yêu cầu JWT và role `ADMIN` hoặc `MANAGER`.

## GET `/dashboard/counter-lead`

### Response DTO: `ApiResponse<LeadCounterResponse>`

```json
{
  "success": true,
  "code": "SUCCESS",
  "message": "Lead counter retrieved successfully",
  "data": {
    "totalLeads": 100,
    "new": 20,
    "nurtureLeads": 15,
    "warmLeads": 25,
    "hotLeads": 20,
    "saleLeads": 10,
    "lostLeads": 5,
    "wonLeads": 5
  }
}
```

## GET `/dashboard/lead-resource`

### Response DTO: `ApiResponse<List<LeadResourceResponse>>`

```json
{
  "success": true,
  "code": "SUCCESS",
  "message": "Lead resource retrieved successfully",
  "data": [
    {
      "source": "FACEBOOK",
      "count": 50
    }
  ]
}
```

## GET `/dashboard/top-leads`

Lấy tối đa 5 lead.

### Response DTO: `ApiResponse<List<TopLeadsResponse>>`

```json
{
  "success": true,
  "code": "SUCCESS",
  "message": "Top leads retrieved successfully",
  "data": [
    {
      "leadId": 1,
      "leadName": "Nguyen Van A",
      "totalScore": 240,
      "leadStatus": "HOT",
      "ownerId": 3,
      "ownerName": "Staff A",
      "courseName": "Java Backend"
    }
  ]
}
```

---

# 4. Lead

Tất cả endpoint yêu cầu JWT.

## GET `/courses`

Lấy danh sách khóa học đang hoạt động để chọn khi tạo Lead. Endpoint yêu cầu JWT.

### Response

```json
[
  { "id": 1, "code": "JAVA-BE", "name": "Java Backend" }
]
```

## GET `/leads`

Lấy danh sách lead phân trang.

### Query parameters

| Parameter | Kiểu | Mặc định |
|---|---|---|
| `page` | integer | `0` |
| `size` | integer | `20` |
| `search` | string | Không |

### Response DTO: `PageResponse<List<LeadResponse>>`

ADMIN thấy toàn bộ Lead; MANAGER thấy Lead được phân công cho user cùng tổ
chức; STAFF chỉ thấy Lead của chính họ.

## GET `/leads/me`

Lấy lead do user hiện tại sở hữu.

### Query parameters

| Parameter | Kiểu | Mặc định |
|---|---|---|
| `page` | integer | `0` |
| `size` | integer | `20` |
| `search` | string | Không |

### Response DTO: `PageResponse<List<LeadResponse>>`

## POST `/leads`

Tạo lead.

### Request DTO: `CreateLeadRequest`

```json
{
  "fullName": "Nguyen Van A",
  "phone": "0900000000",
  "courseId": 1,
  "email": "a@example.com",
  "manychatId": "123",
  "messengerId": "456",
  "zaloUid": "789",
  "leadSource": "FACEBOOK",
  "campaignCode": "SUMMER2026",
  "currentLevel": "BEGINNER",
  "careerGoal": "Backend Developer",
  "painPoint": "Thiếu kinh nghiệm",
  "startTimeline": "IMMEDIATELY",
  "preferredChannel": "ZALO",
  "doNotContact": false
}
```

`courseId` bắt buộc vì mỗi opportunity trong schema phải gắn với một khóa học.
Lead person được tái sử dụng theo số điện thoại chuẩn hóa; opportunity mới
được tạo ở trạng thái `NEW`.

## PUT `/leads/{id}`

Cập nhật lead.

### Request DTO: `LeadUpdateRequest`

```json
{
  "careerGoal": "Full-stack Developer",
  "currentLevel": "INTERMEDIATE",
  "doNotContact": false,
  "email": "new@example.com",
  "fullName": "Nguyen Van B",
  "painPoint": "Cần dự án thực tế",
  "phone": "0911111111",
  "preferredChannel": "ZALO",
  "startTimeline": "THIS_MONTH"
}
```

Lead và opportunity được cập nhật trong DB. Các field không truyền lên được
giữ nguyên.

---

# 5. Lead activity

Route hiện tại nằm dưới `/leads`.

## GET `/leads/{userId}/activities`

Lấy hoạt động của lead hoặc user.

Trạng thái: chưa hoàn thiện, hiện trả chuỗi text.

## POST `/leads/{userId}/activities`

Tạo hoạt động.

Trạng thái: chưa hoàn thiện. Request hiện nhận `String`; chưa có DTO và chưa lưu database.

---

# 6. Lead DTO

## `LeadResponse`

```json
{
  "id": 1,
  "fullName": "Nguyen Van A",
  "phone": "0900000000",
  "email": "a@example.com",
  "manychatId": "123",
  "messengerId": "456",
  "zaloUid": "789",
  "leadSource": "FACEBOOK",
  "campaignCode": "SUMMER2026",
  "currentLevel": "BEGINNER",
  "careerGoal": "Backend Developer",
  "painPoint": "Thiếu kinh nghiệm",
  "startTimeline": "IMMEDIATELY",
  "preferredChannel": "ZALO",
  "fitScore": 80,
  "engagementScore": 70,
  "intentScore": 90,
  "totalScore": 240,
  "leadStage": "HOT",
  "ownerId": 3,
  "ownerName": "Staff A",
  "lastActivityAt": "2026-11-20T04:00:00Z",
  "nextActionAt": "2026-11-21T04:00:00Z",
  "doNotContact": false,
  "createdAt": "2026-11-20T04:00:00Z",
  "updatedAt": "2026-11-20T04:00:00Z"
}
```

## `LeadCounterResponse`

| Field | Kiểu |
|---|---|
| `totalLeads` | number |

| `new` | number |
| `nurtureLeads` | number |
| `warmLeads` | number |
| `hotLeads` | number |
| `saleLeads` | number |
| `lostLeads` | number |
| `wonLeads` | number |

## `LeadResourceResponse`

```json
{
  "source": "FACEBOOK",
  "count": 50
}
```

## `TopLeadsResponse`

```json
{
  "leadId": 1,
  "leadName": "Nguyen Van A",
  "totalScore": 240,
  "leadStatus": "HOT",
  "ownerId": 3,
  "ownerName": "Staff A",
  "courseName": "Java Backend"
}
```

## `UserResponse`

| Field | Kiểu |
|---|---|
| `id` | integer |
| `fullName` | string |
| `email` | string |
| `role` | `UserRole` |
| `status` | `UserStatus` |
| `createdAt` | ISO-8601 offset date-time |
| `updatedAt` | ISO-8601 offset date-time |

---

# 7. UC01–UC16 API implementation notes

Routes in this section are implemented and backed by JPA persistence plus the
V6 business API schema changes. The application currently uses
`spring.jpa.hibernate.ddl-auto=update`; V6 is also supplied for explicit schema
application.

## Authentication

| Method | Route | Status |
|---|---|---|
| `POST` | `/api/v1/auth/change-password` | Uses the existing password service |
| `POST` | `/api/v1/auth/forgot-password` | Creates expiring hashed reset token and sends email |
| `POST` | `/api/v1/auth/reset-password` | Validates one-time token and updates password |
| `POST` | `/api/v1/auth/refresh` | Rotates persisted refresh token and issues access token |

`ForgotPasswordRequest` requires `email`. `ResetPasswordRequest` accepts
`token` and `newPassword`; `RefreshTokenRequest` accepts `refreshToken`.

## Organizations

| Method | Route | Status |
|---|---|---|
| `GET` | `/api/v1/admin/organizations?page=&size=&search=&status=` | Implemented |
| `GET` | `/api/v1/admin/organizations/{id}` | Implemented |
| `POST` | `/api/v1/admin/organizations` | Implemented |
| `PUT` | `/api/v1/admin/organizations/{id}` | Implemented |
| `PATCH` | `/api/v1/admin/organizations/{id}/activate` | Implemented |
| `PATCH` | `/api/v1/admin/organizations/{id}/deactivate` | Implemented; blocked while users are assigned |

All organization routes require the `ADMIN` role. Create/update requests use
`OrganizationRequest` (`name`, `code`, `contactEmail`, `phone`, `address`).

## User management

| Method | Route | Status |
|---|---|---|
| `POST` | `/api/v1/admin/users` | Implemented; requires initial `password` |
| `PUT` | `/api/v1/admin/users/{userId}` | Implemented; password is optional |

Both routes require `ADMIN` and accept `AdminUserRequest` (`fullName`, `email`,
`phone`, `organizationId`, `role`, optional `password`). Existing list, detail, lock, unlock, and
reset-password routes remain available.

## Lead and Opportunity management

| Method | Route | Status |
|---|---|---|
| `GET` | `/api/v1/leads/{id}` | Implemented; visibility scoped by role |
| `POST` | `/api/v1/leads` | Implemented; requires `courseId` |
| `PUT` | `/api/v1/leads/{id}` | Implemented |
| `PATCH` | `/api/v1/leads/{id}/owner` | Implemented; assignment history persisted |
| `POST` | `/api/v1/leads/assignments/bulk` | Implemented; max 500 leads per call |
| `GET` | `/api/v1/leads/{id}/score-events?page=&size=` | Implemented |

`GET /api/v1/leads` additionally accepts `stage`, `source`, `ownerId`,
`createdFrom`, `createdTo`, `followUpFrom`, `followUpTo`, `closed`, `sortBy`,
and `sortDirection`. STAFF sees owned leads; MANAGER sees leads assigned within
their organization; ADMIN sees all leads.
Create/edit requests use the existing `CreateLeadRequest` and
`LeadUpdateRequest`; assignment requests use `AssignLeadRequest` or
`BulkAssignLeadsRequest`.

## CSV import

| Method | Route | Status |
|---|---|---|
| `POST` | `/api/v1/leads/import/preview` | Validates and stores a 24-hour batch; multipart field `file` |
| `POST` | `/api/v1/leads/import/confirm` | Imports valid rows once; JSON field `importId` |

CSV must be UTF-8 and include `fullName`, `phone`, and `courseId` headers.
Optional columns match the create-lead fields. Maximum file size is 5 MB.

## Integrations and webhooks

| Method | Route | Status |
|---|---|---|
| `GET` | `/api/v1/admin/integrations` | Implemented; `ADMIN` only |
| `PUT` | `/api/v1/admin/integrations/{channel}` | Implemented; encrypted credentials; `ADMIN` only |
| `POST` | `/api/v1/integrations/{channel}/leads` | Implemented; signed public webhook |
| `GET` | `/api/v1/integrations/{channel}/verify` | Implemented; token verification |

Webhook signatures use HMAC-SHA256 over compact JSON with object keys sorted;
the header accepts hex or Base64, optionally prefixed by `sha256=`. The
`X-Idempotency-Key` header prevents duplicate processing. Configure
`INTEGRATION_ENCRYPTION_KEY` with at least 32 characters before saving secrets.
Integration credentials are never returned by the response DTO.

## Scoring rules

| Method | Route | Status |
|---|---|---|
| `PUT` | `/api/v1/lead-score-rules` | Updates existing rules; `ADMIN` or `MANAGER` |

The existing `GET /api/v1/lead-score-rules` route remains unchanged. The
inactivity check is a scheduled backend task, not an HTTP API.

## Notifications

All routes require JWT and return notifications addressed only to the current
account.

| Method | Route | Status |
|---|---|---|
| `GET` | `/api/v1/notifications?page=&size=&unreadOnly=` | Implemented; `unreadOnly=true` returns unread, `false` returns read |
| `PATCH` | `/api/v1/notifications/{notificationId}/read` | Implemented; returns `404` if not addressed to current account |
| `PATCH` | `/api/v1/notifications/read-all` | Implemented; returns `204 No Content` |

List responses use `PageResponse<List<NotificationResponse>>`; each item
contains `id`, `type`, `title`, `message`, `referenceType`, `referenceId`,
`isRead`, `readAt`, and `createdAt`. Notifications are created when a Lead is
assigned and when an appointment is created, updated, cancelled, or completed
by someone other than its recipient.
