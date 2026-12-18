# Đặc tả yêu cầu – R2S LeadOps

## 1. Actors

R2S LeadOps là nền tảng **Marketing Automation và Customer Relationship Management (CRM)** hỗ trợ nhiều doanh nghiệp thuộc các lĩnh vực khác nhau quản lý Lead, Customer, Marketing Campaign, Sales Pipeline và hoạt động chăm sóc khách hàng.

Hệ thống được thiết kế theo mô hình **Multi-tenant**, trong đó mỗi doanh nghiệp sử dụng hệ thống được quản lý như một Organization độc lập. Dữ liệu giữa các Organization phải được phân tách và bảo mật.

### 1.1 Platform Actor

| Actor           | Chức năng                                                               |
| --------------- | ----------------------------------------------------------------------- |
| **Super Admin** | Quản lý toàn bộ nền tảng, Organization, người dùng và cấu hình hệ thống |

### 1.2 Organization Actors

| Actor             | Chức năng                                                                            |
| ----------------- | ------------------------------------------------------------------------------------ |
| **Owner**         | Quản lý toàn bộ dữ liệu và cấu hình của Organization                                 |
| **Admin**         | Quản lý người dùng, Role, Permission và dữ liệu trong Organization                   |
| **Manager**       | Quản lý Lead, Customer, Pipeline, Campaign và nhân viên                              |
| **Marketing**     | Quản lý Campaign, Lead Source, Marketing Automation và theo dõi hiệu quả Marketing   |
| **Sales / Staff** | Tiếp nhận Lead được phân công, chăm sóc khách hàng, cập nhật trạng thái và hoạt động |

### 1.3 External Systems

R2S LeadOps có thể tích hợp với các hệ thống bên ngoài để nhận dữ liệu Lead và thực hiện các hoạt động Marketing:

* Facebook
* Instagram
* ManyChat
* Zalo
* Online Forms
* Landing Pages
* Make.com
* Email Services
* Third-party applications thông qua REST API / Webhook

---

# 2. Features

## 2.1 Organization Management

Hệ thống hỗ trợ nhiều doanh nghiệp sử dụng trên cùng một nền tảng.

Các chức năng:

* Tạo Organization / Company
* Cập nhật thông tin Organization
* Quản lý thành viên
* Quản lý Role và Permission
* Cấu hình thông tin doanh nghiệp
* Quản lý trạng thái Organization
* Phân tách dữ liệu giữa các Organization

Mỗi Organization có dữ liệu độc lập:

```text
Organization
├── Users
├── Leads
├── Customers
├── Campaigns
├── Pipelines
├── Activities
├── Automations
└── Settings
```

---

## 2.2 Authentication & Authorization

Hệ thống cung cấp cơ chế xác thực và phân quyền người dùng.

Các chức năng:

* Đăng nhập
* Đăng xuất
* JWT Authentication
* Access Token
* Refresh Token
* Role-Based Access Control
* Permission Management
* Đổi mật khẩu
* Quên mật khẩu
* Khóa / mở khóa tài khoản
* Quản lý trạng thái tài khoản

---

## 2.3 User Management

Cho phép Organization quản lý người dùng và nhân viên.

Các chức năng:

* Tạo User
* Cập nhật User
* Vô hiệu hóa User
* Khóa / mở khóa User
* Phân Role
* Quản lý thông tin cá nhân
* Reset mật khẩu
* Theo dõi trạng thái hoạt động của User

---

# 3. Lead Management

Lead Management là module quản lý khách hàng tiềm năng từ nhiều nguồn khác nhau.

Các chức năng:

* Tạo Lead
* Import Lead
* Nhận Lead thông qua Webhook / API
* Cập nhật Lead
* Xóa / Archive Lead
* Tìm kiếm Lead
* Filter
* Sort
* Pagination
* Xem chi tiết Lead
* Gắn Tag
* Gán Owner
* Theo dõi lịch sử hoạt động

Thông tin Lead cơ bản:

```text
Lead
├── Full Name
├── Phone
├── Email
├── Source
├── Campaign
├── Owner
├── Pipeline
├── Stage
├── Score
├── Tags
├── Created At
└── Updated At
```

---

# 4. Customer Management

Lead sau khi được chuyển đổi có thể trở thành Customer.

```text
Lead
   ↓
Qualified
   ↓
Converted
   ↓
Customer
```

Các chức năng:

* Tạo Customer
* Chuyển Lead thành Customer
* Cập nhật Customer
* Xem Customer Profile
* Quản lý thông tin liên hệ
* Theo dõi lịch sử tương tác
* Theo dõi giao dịch
* Gắn Tag
* Ghi chú
* Follow-up
* Customer Segmentation

---

# 5. Pipeline Management

Hệ thống cho phép mỗi Organization tự cấu hình Sales / Lead Pipeline phù hợp với lĩnh vực kinh doanh.

Ví dụ:

### Education

```text
New
 ↓
Contacted
 ↓
Consulting
 ↓
Trial
 ↓
Enrolled
 ↓
Won
```

### Real Estate

```text
New
 ↓
Qualified
 ↓
Viewing
 ↓
Negotiation
 ↓
Contract
 ↓
Won
```

### Dental

```text
New
 ↓
Consultation
 ↓
Appointment
 ↓
Treatment
 ↓
Completed
```

Các chức năng:

* Tạo Pipeline
* Cập nhật Pipeline
* Xóa Pipeline
* Tạo Stage
* Cập nhật Stage
* Xóa Stage
* Sắp xếp Stage
* Chuyển Lead giữa các Stage
* Thiết lập Stage mặc định
* Thiết lập điều kiện chuyển Stage

Pipeline và Stage không được hard-code theo một ngành cụ thể.

---

# 6. Custom Fields

Custom Fields cho phép mỗi Organization tạo các trường dữ liệu riêng phù hợp với lĩnh vực kinh doanh.

Ví dụ đối với Education:

```text
Course Interest
Current Level
Career Goal
Expected Start Date
```

Đối với Real Estate:

```text
Property Type
Budget
Location
Purpose
```

Đối với Automotive:

```text
Car Model
Budget
Purchase Time
Trade-in
```

Đối với Dental:

```text
Service
Preferred Date
Consultation Type
```

Các chức năng:

* Tạo Custom Field
* Cập nhật Custom Field
* Xóa Custom Field
* Thiết lập Field Type
* Thiết lập Required / Optional
* Thiết lập Default Value
* Lưu Custom Field Value

Các loại Field có thể hỗ trợ:

```text
Text
Number
Date
Boolean
Select
Multi-select
Email
Phone
URL
```

---

# 7. Lead Scoring

Hệ thống hỗ trợ đánh giá chất lượng Lead.

Các Score mặc định:

```text
Fit Score
Engagement Score
Intent Score
Total Score
```

Hệ thống có thể cho phép Organization cấu hình các Rule để tính Score.

Ví dụ:

```text
Lead opens email
→ +10 points

Lead visits pricing page
→ +20 points

Lead submits consultation form
→ +30 points
```

Dựa trên Total Score, hệ thống có thể xác định mức độ ưu tiên:

```text
Score < 30
→ Low

30 - 69
→ Medium

>= 70
→ High / Hot
```

---

# 8. Lead Assignment

Hệ thống hỗ trợ phân Lead tự động cho nhân viên.

Các phương thức Assignment:

* Round Robin
* Load Balancing
* By Team
* By Source
* By Campaign
* By Location
* Manual Assignment

Ví dụ:

```text
New Lead
    ↓
Check Source
    ↓
Facebook
    ↓
Sales Team
    ↓
Round Robin
    ↓
Staff A
```

Manager có thể:

* Assign Lead
* Reassign Lead
* Theo dõi Lead của Staff
* Theo dõi số lượng Lead của từng Staff
* Theo dõi hiệu suất xử lý Lead

---

# 9. Marketing Campaign Management

Quản lý các hoạt động Marketing Campaign.

Các chức năng:

* Tạo Campaign
* Cập nhật Campaign
* Xóa Campaign
* Campaign Status
* Campaign Budget
* Lead Source
* Theo dõi số lượng Lead
* Theo dõi Conversion Rate
* Theo dõi Cost per Lead
* Theo dõi hiệu quả Campaign

Ví dụ:

```text
Campaign
"Facebook Ads - Product A"

        ↓

120 Leads
        ↓

30 Qualified Leads
        ↓

10 Customers
```

---

# 10. Lead Source Management

Cho phép Organization quản lý các nguồn Lead.

Ví dụ:

```text
Facebook
Instagram
Website
Landing Page
Zalo
Google Forms
Referral
Manual
API
Other
```

Lead Source có thể được tạo và cấu hình bởi Organization thay vì hard-code trong hệ thống.

---

# 11. Activity Management

Hệ thống ghi nhận toàn bộ hoạt động liên quan đến Lead và Customer.

Các loại Activity:

* Call
* SMS
* Email
* Chat
* Meeting
* Note
* Follow-up
* Status Change
* Assignment
* Customer Conversion
* Other

Ví dụ Activity Timeline:

```text
10:00  Lead created
10:05  Assigned to Staff A
10:20  Staff called customer
11:00  Customer replied
13:00  Stage → Qualified
15:00  Follow-up scheduled
```

Hệ thống hỗ trợ:

* Last Activity
* Next Action
* Activity Timeline
* Activity History
* Follow-up Reminder

---

# 12. Marketing Automation

Marketing Automation cho phép Organization thiết lập các Workflow tự động.

Mô hình:

```text
Trigger
   ↓
Condition
   ↓
Action
```

Ví dụ:

```text
WHEN
New Lead created

IF
Score > 70

THEN
Assign Staff
+
Send Notification
+
Add Tag "HOT"
+
Create Follow-up Task
```

Ví dụ khác:

```text
WHEN
No activity for 7 days

THEN
Create Follow-up
+
Notify Owner
```

Các thành phần:

* Trigger
* Condition
* Action
* Workflow
* Automation Rule

---

# 13. Webhook & Integration

Hệ thống hỗ trợ tích hợp với các nền tảng bên ngoài.

Các chức năng:

* Receive Lead qua Webhook
* Receive Data qua REST API
* Validate Request
* Verify Webhook Signature
* Normalize Data
* Deduplicate Lead
* Create / Update Lead
* Trigger Automation
* Trigger Lead Assignment
* Trigger Notification

Ví dụ API:

```http
POST /api/v1/webhooks/leads
```

Các hệ thống có thể tích hợp:

```text
Facebook
Instagram
ManyChat
Zalo
Make.com
Website
Landing Page
Online Forms
Third-party Applications
```

---

# 14. Notification

Hệ thống cung cấp Notification cho User.

Các trường hợp:

* New Lead assigned
* Lead reassigned
* New Activity
* Follow-up Reminder
* Lead becomes High Priority
* Customer Conversion
* Task Deadline
* Automation Event

---

# 15. Dashboard & Analytics

Dashboard cung cấp dữ liệu tổng quan về Marketing, Sales và Customer.

## 15.1 Marketing Dashboard

* Total Leads
* Leads by Source
* Leads by Campaign
* Conversion Rate
* Cost per Lead
* Campaign Performance

## 15.2 Sales Dashboard

* Leads by Pipeline
* Leads by Stage
* Leads by Staff
* Qualified Leads
* Won / Lost Leads
* Sales Performance

## 15.3 Customer Dashboard

* Total Customers
* New Customers
* Returning Customers
* Customer Activity
* Customer Conversion Rate

## 15.4 Overall Performance

```text
Leads
   ↓
Qualified Leads
   ↓
Customers
   ↓
Revenue
```

---

# 16. Frontend

Frontend được phát triển bằng **React Native**, cung cấp ứng dụng mobile cho các Organization sử dụng hệ thống.

## 16.1 Main Screens

```text
Login
   ↓
Organization
   ↓
Dashboard
   ├── Marketing
   ├── Sales
   └── Customers

Leads
   ├── Search
   ├── Filter
   ├── Sort
   └── Lead Detail
        ├── Information
        ├── Custom Fields
        ├── Pipeline
        ├── Activities
        └── Assignment

Customers
   ├── Customer List
   └── Customer Detail

Campaigns
   ├── Campaign List
   └── Campaign Detail

Automation
   ├── Workflow List
   └── Workflow Detail

Users
Settings
Notifications
Profile
```

Frontend chịu trách nhiệm:

* UI / UX
* Navigation
* Form Input
* Client-side Validation
* API Communication
* Token Management
* Hiển thị Dashboard
* Hiển thị Lead / Customer
* Hiển thị Notification

Business Logic quan trọng được xử lý tại Backend.

---

# 17. Backend

Backend được phát triển bằng **Java Spring Boot** và cung cấp RESTful API cho React Native và các hệ thống bên ngoài.

Kiến trúc:

```text
React Native
      ↓
   REST API
      ↓
 Controller
      ↓
   Service
      ↓
 Repository
      ↓
 PostgreSQL
```

Các Backend Module:

```text
Authentication
Organization
User Management
Role & Permission
Lead Management
Customer Management
Pipeline Management
Custom Fields
Campaign Management
Lead Source
Lead Assignment
Lead Scoring
Activity Management
Marketing Automation
Notification
Dashboard & Analytics
Webhook
Integration
API Documentation
```

## 17.1 Business Logic

Backend chịu trách nhiệm xử lý các nghiệp vụ:

```text
Receive Lead
      ↓
Validate Data
      ↓
Find / Create Lead
      ↓
Deduplicate
      ↓
Create Opportunity / Deal
      ↓
Calculate Score
      ↓
Run Automation
      ↓
Assign Staff
      ↓
Create Activity
      ↓
Send Notification
      ↓
Save Database
```

---

# 18. Multi-tenancy

R2S LeadOps được thiết kế theo mô hình Multi-tenant.

Mỗi Organization có dữ liệu độc lập.

Các Entity chính có thể liên kết với Organization:

```text
Organization
    │
    ├── Users
    ├── Leads
    ├── Customers
    ├── Campaigns
    ├── Pipelines
    ├── Activities
    ├── Custom Fields
    ├── Automations
    └── Notifications
```

Các dữ liệu thuộc Organization phải được kiểm soát bằng `organization_id`.

Ví dụ:

```text
User A
   ↓
Organization A
   ↓
Only Organization A Data
```

User của Organization A không được phép truy cập dữ liệu của Organization B.

---

# 19. Security

Hệ thống phải đảm bảo:

* JWT Authentication
* Password Hashing
* Role-Based Authorization
* Permission-Based Authorization
* Organization Data Isolation
* API Validation
* Webhook Authentication
* Input Validation
* Secure Password Policy
* Account Locking
* Refresh Token Management
* HTTPS khi triển khai Production

---

# 20. Non-Functional Requirements

## 20.1 Performance

* API response time phù hợp với các thao tác thông thường.
* Hỗ trợ Pagination đối với dữ liệu lớn.
* Database Query được tối ưu.
* Hạn chế tải toàn bộ Lead / Customer cùng lúc.

## 20.2 Scalability

Hệ thống có khả năng mở rộng khi:

* Số lượng Organization tăng.
* Số lượng User tăng.
* Số lượng Lead tăng.
* Số lượng Campaign tăng.
* Số lượng Automation tăng.

## 20.3 Availability

* Hệ thống có khả năng hoạt động ổn định.
* Có cơ chế xử lý lỗi.
* Có Logging.
* Có Database Backup khi triển khai Production.

## 20.4 Maintainability

* Backend sử dụng Layered Architecture.
* Code được tổ chức theo Module.
* Business Logic nằm trong Service Layer.
* API được document bằng OpenAPI.
* Sử dụng Git / GitHub để quản lý source code.

## 20.5 Usability

* Giao diện đơn giản và dễ sử dụng.
* Responsive trên các kích thước thiết bị được hỗ trợ.
* Các thao tác Lead / Customer phổ biến có thể thực hiện nhanh chóng.
* Dashboard dễ hiểu.

---

# 21. Technology Stack

| Thành phần                        | Công nghệ              |
| --------------------------------- | ---------------------- |
| **Mobile Frontend**               | React Native           |
| **Programming Language**          | TypeScript             |
| **Backend Language**              | Java                   |
| **Backend Framework**             | Spring Boot            |
| **Security**                      | Spring Security        |
| **Authentication**                | JWT                    |
| **ORM**                           | Hibernate              |
| **Data Access**                   | Spring Data JPA        |
| **Database**                      | PostgreSQL             |
| **API**                           | RESTful API            |
| **API Documentation**             | OpenAPI + Scalar       |
| **API Testing**                   | Postman                |
| **Integration / Automation**      | Make.com               |
| **Webhook**                       | Spring Boot REST API   |
| **Build / Dependency Management** | Maven                  |
| **Version Control**               | Git / GitHub           |
| **Development Tools**             | IntelliJ IDEA, VS Code |

---

# 22. Overall System Flow

```text
                 External Systems
                       │
        ┌──────────────┼──────────────┐
        │              │              │
    Facebook       Instagram      Online Forms
        │              │              │
        └──────────────┼──────────────┘
                       ↓
                   Make.com
                       │
                  API / Webhook
                       ↓
              ┌─────────────────┐
              │   Spring Boot   │
              │                 │
              │ Lead Management │
              │ Customer CRM    │
              │ Campaign        │
              │ Pipeline        │
              │ Scoring         │
              │ Assignment      │
              │ Automation      │
              │ Notification    │
              └────────┬────────┘
                       │
                       ↓
                  PostgreSQL
                       ↑
                       │
                   REST API
                       │
                       ↓
              ┌─────────────────┐
              │  React Native   │
              │                 │
              │ Dashboard       │
              │ Leads           │
              │ Customers       │
              │ Campaigns       │
              │ Activities      │
              │ Automation      │
              │ Users           │
              └─────────────────┘
```

# 23. System Objective

R2S LeadOps hướng tới việc xây dựng một nền tảng **Marketing Automation và CRM đa doanh nghiệp**, cho phép các doanh nghiệp thuộc nhiều lĩnh vực khác nhau quản lý toàn bộ vòng đời của khách hàng:

```text
Marketing
    ↓
Lead Capture
    ↓
Lead Management
    ↓
Lead Scoring
    ↓
Lead Assignment
    ↓
Sales Pipeline
    ↓
Customer Conversion
    ↓
Customer Management
    ↓
Customer Nurturing
    ↓
Analytics
```

Hệ thống không phụ thuộc vào một lĩnh vực kinh doanh cụ thể. Các thành phần như **Pipeline, Stage, Lead Source, Custom Fields, Scoring Rules và Automation Rules** có thể được Organization cấu hình để phù hợp với nhu cầu riêng.
