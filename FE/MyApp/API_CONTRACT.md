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
    "tokenType": "Bearer"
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
    "tokenType": "Bearer"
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

Hiện DTO chưa có field:

```json
{}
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

Lưu ý: nghiệp vụ gửi email/reset password hiện chưa triển khai trong service.

## POST `/auth/change-password`

Yêu cầu JWT.

### Request DTO: `ChangePasswordRequest`

```json
{
  "oldPassword": "123456",
  "newPassword": "654321"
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

## GET `/leads`

Lấy danh sách lead phân trang.

### Query parameters

| Parameter | Kiểu | Mặc định |
|---|---|---|
| `page` | integer | `0` |
| `size` | integer | `20` |
| `search` | string | Không |

### Response DTO: `PageResponse<List<LeadResponse>>`

Trạng thái triển khai:

- `ADMIN`: hoạt động.
- `MANAGER` và `STAFF`: chưa triển khai, có thể trả `null`.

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

Trạng thái: chưa lưu dữ liệu. Controller hiện trả HTTP `200` với body rỗng.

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

Trạng thái: chưa lưu dữ liệu. Controller hiện trả HTTP `200` với body rỗng.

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
