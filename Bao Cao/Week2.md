# Thiết kế logic giao diện R2S LeadOps (React Native)

## 1. Nguyên tắc chung

* **Một app duy nhất cho 3 role.** Sau khi login, UI đọc `role` từ JWT/profile để quyết định hiển thị tab, nút và dữ liệu.
* **Ẩn/hiện ở frontend chỉ là UX.** Quyền thật vẫn do Spring Security chặn ở backend.
* **Frontend không tính toán business logic.** Điểm `Fit / Engagement / Intent / Total`, phân Lead và chuyển Stage hợp lệ đều do Backend quyết định. Frontend chỉ hiển thị kết quả và gửi hành động.
* **Mobile ưu tiên "xem nhanh, thao tác nhanh".** Staff chủ yếu cần biết Lead nào cần gọi, thực hiện hoạt động chăm sóc và cập nhật trạng thái.

---

## 2. Cấu trúc điều hướng

```text
App
├── Auth Stack (chưa đăng nhập)
│   ├── Login
│   └── Forgot Password
│
└── Main (đã đăng nhập) – Bottom Tabs theo role
    ├── Dashboard
    ├── Leads ──► Lead Detail ──► Add Activity / Update Stage
    ├── Assignment      (Manager, Admin)
    ├── Users           (Admin)
    ├── Notifications
    └── Profile ──► Change Password
```

### Phân quyền Navigation

| Tab           |        Staff       |     Manager     |     Admin     |
| ------------- | :----------------: | :-------------: | :-----------: |
| Dashboard     |  Số liệu của mình  | Số liệu cả team | Toàn hệ thống |
| Leads         | Chỉ Lead được giao |   Tất cả Lead   |  Tất cả Lead  |
| Assignment    |          ❌         |        ✅        |       ✅       |
| Users         |          ❌         |        ❌        |       ✅       |
| Notifications |          ✅         |        ✅        |       ✅       |
| Profile       |          ✅         |        ✅        |       ✅       |

Tab bar nên giới hạn tối đa **5 mục chính**. Nếu Admin có nhiều chức năng hơn, các chức năng ít sử dụng như `Users` có thể được đưa vào `Profile` hoặc menu `More`.

---

## 3. Logic từng màn hình

### 3.1. Login

Luồng đăng nhập:

```text
Login Screen
     ↓
POST /auth/login
     ↓
Nhận JWT
     ↓
Lưu Access Token / Refresh Token
     ↓
GET /auth/me
     ↓
Xác định Role
     ↓
Main Navigation
     ↓
Dashboard
```

Các yêu cầu:

* Gọi API Login và nhận JWT.
* Lưu token vào **Secure Storage** như Keychain trên iOS hoặc Keystore trên Android.
* Không lưu access token vào `AsyncStorage` thông thường.
* Nếu tài khoản bị khóa, hiển thị thông báo rõ ràng và không cho phép truy cập hệ thống.
* Khi API trả về `401`, Axios interceptor thực hiện refresh token nếu có thể.
* Nếu refresh token không hợp lệ hoặc hết hạn, xóa session và đưa người dùng về Login.

---

### 3.2. Dashboard

Dashboard cung cấp thông tin tổng quan tùy theo Role.

Các thành phần chính:

```text
Dashboard
│
├── Total Leads
├── Leads by Stage
├── Leads by Source
├── Top Leads
└── Lead Resource
```

#### Total Leads

Hiển thị các chỉ số:

* Total Leads
* New Leads
* Hot Leads
* Won Leads
* Lost Leads

#### Leads by Stage

Biểu đồ dạng Bar/Funnel:

```text
NEW       █████████████
NURTURE   █████████
WARM      ███████
HOT       █████
SALE      ███
WON       ██
LOST      █
```

Khi người dùng bấm vào một Stage:

```text
Dashboard
    ↓
Stage: HOT
    ↓
Lead List
    ↓
Filter = HOT
```

#### Leads by Source

Ví dụ:

```text
Facebook     420
Instagram    280
ManyChat     210
Online Form  180
Other        160
```

#### Top Leads

Hiển thị các Lead có `Total Score` cao nhất.

Khi chọn Lead:

```text
Top Leads
    ↓
Select Lead
    ↓
Lead Detail
```

---

### 3.3. Lead List

Màn hình Lead List cho phép người dùng tìm kiếm, lọc và sắp xếp Lead.

```text
Lead List
│
├── Search
├── Filter
├── Sort
└── Lead Cards
```

#### Search

Cho phép tìm kiếm theo:

* Họ tên
* Số điện thoại
* Email

Nên sử dụng **debounce khoảng 400ms** để tránh gọi API liên tục khi người dùng nhập dữ liệu.

Ví dụ:

```text
User nhập:
Nguyen

     ↓
Debounce 400ms

     ↓

GET /leads?search=Nguyen
```

#### Filter

Filter được hiển thị bằng Bottom Sheet.

Các điều kiện:

```text
Filter
├── Stage
├── Lead Source
├── Staff
├── Score Range
└── Next Action quá hạn
```

#### Sort

Các lựa chọn:

```text
Sort
├── Total Score
├── Created Date
└── Last Activity
```

Search, Filter và Sort đều được gửi lên Backend thông qua Query Parameters.

Frontend **không tải toàn bộ Lead rồi tự filter**.

#### Pagination

Sử dụng Infinite Scroll với:

* `FlatList`
* `onEndReached`
* Pull-to-refresh

Luồng:

```text
Load Page 1
     ↓
User scroll
     ↓
onEndReached
     ↓
Load Page 2
     ↓
Append data
     ↓
...
```

#### Lead Card

Mỗi Lead Card hiển thị:

```text
┌─────────────────────────────┐
│ Nguyễn Văn A                │
│ 0901234567                  │
│                             │
│ Stage: HOT                  │
│ Total Score: 85             │
│ Source: Facebook            │
│ Owner: Nguyễn Văn B         │
│                             │
│ Last Activity: 2h ago       │
│ Next Action: Today 15:00    │
└─────────────────────────────┘
```

Nếu `Next Action` đã quá hạn:

```text
Next Action: Overdue
```

được hiển thị nổi bật để Staff dễ nhận biết.

---

### 3.4. Lead Detail

Lead Detail là màn hình trung tâm của quá trình chăm sóc Lead.

Phần Header:

```text
Lead Detail

Nguyễn Văn A
HOT
Score: 85
```

Bên dưới chia thành 3 Tab:

```text
┌────────────┬──────────────┬─────────────┐
│ Information│ Opportunity  │ Activities  │
└────────────┴──────────────┴─────────────┘
```

#### Information

Hiển thị:

* Full Name
* Phone
* Email
* Lead Source
* Campaign
* Assigned Staff
* Contact IDs
* Custom information nếu có

Score:

```text
Fit Score          80
Engagement Score   75
Intent Score       90
-----------------------
Total Score        82
```

Các Score là **read-only** trên Frontend.

#### Opportunity

Hiển thị danh sách Lead Opportunity:

```text
Opportunity
│
├── Campaign
├── Source
├── Current Stage
├── Assigned Staff
└── Created Date
```

Một Lead có thể có nhiều Opportunity.

Ví dụ:

```text
Nguyễn Văn A
│
├── Opportunity 1
│   ├── Campaign: Java
│   ├── Source: Facebook
│   ├── Stage: WON
│   └── Owner: Staff A
│
└── Opportunity 2
    ├── Campaign: React
    ├── Source: Website
    ├── Stage: HOT
    └── Owner: Staff B
```

#### Activities

Hiển thị Timeline lịch sử chăm sóc:

```text
Activities

Today
│
├── 📞 Call
│   Staff A
│   10:30
│
├── 💬 Message
│   Staff A
│   09:15
│
└── 📝 Note
    Staff A
    08:30

Yesterday
│
└── 📧 Email
    Staff A
```

---

### 3.5. Add Activity

Staff có thể ghi nhận hoạt động chăm sóc Lead.

Luồng:

```text
Lead Detail
     ↓
Add Activity
     ↓
Select Activity Type
     ↓
Enter Content
     ↓
Set Next Action
     ↓
Save
```

Activity Type:

* Call
* Message
* Email
* Meeting
* Note
* Follow-up

Form:

```text
Add Activity

Type
[ Call ▼ ]

Content
[________________________]
[________________________]

Next Action Date
[ 05/10/2026 ]

Next Action
[ Call customer again ]

[ Cancel ] [ Save ]
```

Sau khi lưu:

```text
POST /lead-activities
       ↓
Backend
       ↓
Create Activity
       ↓
Update Last Activity
       ↓
Update Next Action
       ↓
Refresh Lead Detail
```

---

### 3.6. Update Stage

Staff có thể cập nhật Stage nếu có quyền.

Luồng:

```text
Lead Detail
     ↓
Update Stage
     ↓
Select Stage
     ↓
Confirm
     ↓
Backend Validation
     ↓
Update Stage
```

Các Stage:

```text
NEW
 ↓
NURTURE
 ↓
WARM
 ↓
HOT
 ↓
SALE
 ├──► WON
 └──► LOST
```

Frontend chỉ hiển thị các Stage phù hợp với trạng thái hiện tại.

Ví dụ:

```text
Current Stage: HOT

Available:
☑ SALE
☑ LOST
```

Khi chuyển sang `LOST`:

```text
Select LOST
     ↓
Enter Lost Reason
     ↓
Confirm
```

Khi chuyển sang `WON` hoặc `LOST`, hệ thống yêu cầu xác nhận trước khi thực hiện.

Backend vẫn là nơi quyết định Stage nào thực sự hợp lệ.

---

### 3.7. Lead Assignment

Chức năng dành cho **Manager và Admin**.

```text
Assignment
│
├── Unassigned Leads
├── Leads requiring reassignment
└── Staff Workload
```

Staff Workload:

```text
Staff             Current Leads
--------------------------------
Nguyễn Văn A          25
Trần Văn B            18
Lê Văn C              31
```

Manager/Admin có thể:

1. Chọn một hoặc nhiều Lead.
2. Chọn Staff.
3. Xác nhận Assignment.

```text
Select Leads
     ↓
Select Staff
     ↓
Confirm
     ↓
PUT /lead-opportunities/assignment
```

### Automatic Assignment

Lead mới nhận từ Webhook vẫn được Backend tự động phân:

```text
Make.com / Facebook / Form
          ↓
       Webhook
          ↓
        Backend
          ↓
      Create Lead
          ↓
 Create Opportunity
          ↓
    Calculate Score
          ↓
    Auto Assignment
          ↓
       Staff
          ↓
    Notification
```

Màn hình Assignment chỉ dùng để **can thiệp thủ công**, không thay thế cơ chế auto-assignment.

---

### 3.8. User Management

Chức năng dành cho Admin.

Luồng:

```text
Admin
  ↓
Users
  ↓
User List
  ↓
User Detail
```

User List hỗ trợ:

* Search
* Filter Role
* Filter Status

Ví dụ:

```text
Users

Search
[ Nguyễn ]

Role:
[ All ▼ ]

Status:
[ Active ▼ ]

┌───────────────────────────┐
│ Nguyễn Văn A              │
│ STAFF                     │
│ ACTIVE                    │
└───────────────────────────┘

┌───────────────────────────┐
│ Trần Văn B                │
│ MANAGER                   │
│ ACTIVE                    │
└───────────────────────────┘
```

User Detail:

```text
User Detail
│
├── Full Name
├── Email
├── Role
├── Status
│
├── Edit User
├── Lock Account
├── Unlock Account
└── Reset Password
```

Các thao tác `Lock`, `Unlock` và `Reset Password` đều yêu cầu Confirmation Dialog.

---

### 3.9. Notifications

Notification giúp người dùng nhận biết các sự kiện cần xử lý.

Các loại thông báo:

```text
Notifications

🔔 New Lead Assigned
   Nguyễn Văn A was assigned to you.

🔔 Follow-up Reminder
   Follow up Nguyễn Văn B today.

🔔 Lead Reassigned
   Nguyễn Văn C was assigned to another staff.

🔔 New Lead
   New lead received from Facebook.
```

Luồng:

```text
Notification
     ↓
Select Notification
     ↓
Related Entity
     ↓
Lead Detail / Activity Detail
```

---

### 3.10. Profile

```text
Profile

Avatar

Full Name
Nguyễn Văn A

Email
email@example.com

Role
STAFF

Status
ACTIVE

[Change Password]

[Logout]
```

Profile là màn hình dùng chung cho cả:

* Admin
* Manager
* Staff

---

### 3.11. Change Password

Luồng:

```text
Profile
   ↓
Change Password
   ↓
Submit
   ↓
POST /auth/change-password
   ↓
Validate Password
   ↓
Update Password
   ↓
Success
   ↓
Profile
```

Form:

```text
Change Password

Current Password
[________________]

New Password
[________________]

Confirm Password
[________________]

[ Change Password ]
```

---

## 4. Role-Based UI

Ứng dụng sử dụng cùng một codebase React Native nhưng thay đổi UI dựa trên Role và Permission.

| Screen / Feature | Admin | Manager |  Staff  |
| ---------------- | :---: | :-----: | :-----: |
| Dashboard        |   ✅   |    ✅    |    ✅    |
| All Leads        |   ✅   |    ✅    |    ❌    |
| My Leads         |   ✅   |    ✅    |    ✅    |
| Create Lead      |   ✅   |    ✅    |    ✅    |
| Lead Detail      |   ✅   |    ✅    |    ✅    |
| Update Lead      |   ✅   |    ✅    |    ✅    |
| Assignment       |   ✅   |    ✅    |    ❌    |
| User Management  |   ✅   |    ❌    |    ❌    |
| Lead Statistics  |   ✅   |    ✅    | Limited |
| Activity         |   ✅   |    ✅    |    ✅    |
| Notifications    |   ✅   |    ✅    |    ✅    |
| Profile          |   ✅   |    ✅    |    ✅    |

### Navigation theo Role

#### Admin

```text
Admin
├── Dashboard
├── Leads
├── Assignment
├── Users
├── Notifications
└── Profile
```

#### Manager

```text
Manager
├── Dashboard
├── Leads
├── Assignment
├── Notifications
└── Profile
```

#### Staff

```text
Staff
├── Dashboard
├── My Leads
├── Activities
├── Notifications
└── Profile
```

Frontend chỉ chịu trách nhiệm **ẩn/hiện UI theo Permission**. Backend vẫn phải kiểm tra quyền đối với tất cả API.

---

## 5. Kiến trúc Code Frontend

Cấu trúc thư mục đề xuất:

```text
src/
├── api/
│   ├── axios.ts
│   ├── authApi.ts
│   ├── leadApi.ts
│   ├── activityApi.ts
│   ├── assignmentApi.ts
│   └── userApi.ts
│
├── features/
│   ├── auth/
│   ├── dashboard/
│   ├── leads/
│   │   ├── screens/
│   │   │   ├── LeadListScreen.tsx
│   │   │   ├── LeadDetailScreen.tsx
│   │   │   ├── CreateLeadScreen.tsx
│   │   │   └── AddActivityScreen.tsx
│   │   ├── components/
│   │   └── hooks/
│   │
│   ├── assignment/
│   └── users/
│
├── navigation/
│   ├── AuthStack.tsx
│   ├── MainTabs.tsx
│   ├── AdminTabs.tsx
│   ├── ManagerTabs.tsx
│   ├── StaffTabs.tsx
│   └── RoleGuard.tsx
│
├── components/
│   ├── LeadCard.tsx
│   ├── StageBadge.tsx
│   ├── ScoreBar.tsx
│   ├── EmptyState.tsx
│   ├── ErrorState.tsx
│   └── LoadingSkeleton.tsx
│
├── store/
│   └── authStore.ts
│
└── utils/
```

---

## 6. Thư viện Frontend đề xuất

| Chức năng            | Thư viện                                       |
| -------------------- | ---------------------------------------------- |
| Navigation           | React Navigation                               |
| Server State         | TanStack Query                                 |
| Authentication State | Zustand hoặc Context API                       |
| HTTP Client          | Axios                                          |
| Form                 | React Hook Form                                |
| Validation           | Zod                                            |
| Chart                | react-native-gifted-charts hoặc victory-native |
| Secure Storage       | Expo SecureStore hoặc react-native-keychain    |
| List                 | FlatList                                       |

### Vai trò của từng nhóm thư viện

```text
React Native
     │
     ├── React Navigation
     │       └── Navigation
     │
     ├── Zustand / Context
     │       └── Auth State
     │
     ├── TanStack Query
     │       └── API / Server State / Cache
     │
     ├── Axios
     │       └── HTTP Request / JWT Interceptor
     │
     ├── React Hook Form + Zod
     │       └── Form / Validation
     │
     └── Secure Storage
             └── Token Storage
```

---

## 7. Các trạng thái UI

Mọi màn hình gọi API cần xử lý các trạng thái cơ bản.

### Loading

Sử dụng Skeleton thay vì chỉ hiển thị Spinner:

```text
Lead List
│
├── █████████████
├── █████████
├── ███████████
└── █████████
```

### Empty

```text
No Leads Found

Chưa có Lead nào được giao.

[Refresh]
```

### Error

```text
Something went wrong.

Không thể tải danh sách Lead.

[Thử lại]
```

### Offline

Khi mất mạng:

```text
⚠ Bạn đang offline.
Một số chức năng có thể không hoạt động.
```

Các thao tác ghi dữ liệu nên được vô hiệu hóa hoặc thông báo rõ ràng cho người dùng.

### Unauthorized – 401

```text
Session expired.

Vui lòng đăng nhập lại.
```

### Forbidden – 403

```text
Access Denied.

Bạn không có quyền thực hiện thao tác này.
```

Sau đó có thể đưa người dùng quay lại màn hình trước.

---

## 8. Luồng nghiệp vụ đầu-cuối

Luồng chính của hệ thống:

```text
Make.com / Facebook / Instagram / Online Form
                    ↓
                 Webhook
                    ↓
              Validate Data
                    ↓
             Find / Create Lead
                    ↓
          Create Lead Opportunity
                    ↓
             Calculate Score
                    ↓
             Auto Assignment
                    ↓
             Notification
                    ↓
               Staff mở Lead
                    ↓
             Lead Detail
                    ↓
           Call / Message / Meeting
                    ↓
              Add Activity
                    ↓
             Set Next Action
                    ↓
              Update Stage
                    ↓
         WARM → HOT → SALE
                    ↓
             ┌──────┴──────┐
             ↓             ↓
            WON           LOST
             ↓             ↓
        Dashboard      Dashboard
          Update          Update
```

---

## 9. Luồng điều hướng tổng thể

```text
                           ┌──────────────┐
                           │ Splash Screen│
                           └──────┬───────┘
                                  ↓
                           ┌──────────────┐
                           │     Login    │
                           └──────┬───────┘
                                  ↓
                         ┌──────────────────┐
                         │ JWT / User / Role│
                         └────────┬─────────┘
                                  ↓
                           ┌──────────────┐
                           │   Dashboard  │
                           └──────┬───────┘
                                  │
              ┌───────────────────┼───────────────────┐
              ↓                   ↓                   ↓
        ┌───────────┐       ┌────────────┐      ┌──────────────┐
        │   Leads   │       │ Assignment │      │    Users     │
        └─────┬─────┘       └────────────┘      └──────────────┘
              ↓
        ┌──────────────┐
        │ Lead Detail  │
        └──────┬───────┘
               │
      ┌────────┼──────────┐
      ↓        ↓          ↓
Information Opportunity Activities
                         │
                         ↓
                    Add Activity
                         │
                         ↓
                    Next Action
                         │
                         ↓
                    Update Stage
                         │
                    ┌────┴────┐
                    ↓         ↓
                   WON       LOST
                    │         │
                    └────┬────┘
                         ↓
                     Dashboard
```

---

## 10. Nguyên tắc thiết kế giao diện

Thiết kế giao diện R2S LeadOps tuân theo các nguyên tắc:

1. **Role-Based UI** – giao diện thay đổi theo quyền của Admin, Manager và Staff.
2. **Mobile-First** – tối ưu cho React Native và thao tác trên thiết bị di động.
3. **Action-Oriented** – các thao tác thường xuyên như Call, Message, Add Activity và Update Stage được đặt gần Lead Detail.
4. **Consistent Navigation** – sử dụng Bottom Tab và Stack Navigation thống nhất.
5. **Backend-Driven** – Frontend không xử lý các business logic quan trọng như Scoring và Assignment.
6. **Clear Feedback** – mọi thao tác Create và Update đều có Loading, Success và Error State.
7. **State Preservation** – khi quay lại Lead List, Search, Filter, Sort và Pagination nên được giữ nguyên.
8. **Security First** – token được lưu trong Secure Storage và quyền truy cập được kiểm tra tại Backend.
9. **Scalable Architecture** – cấu trúc Feature-based giúp dễ dàng bổ sung các module mới trong tương lai.
