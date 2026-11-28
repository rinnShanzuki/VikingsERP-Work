# Vikings Grill ERP — Integrated Restaurant Enterprise Resource Planning Suite
> **Location:** Roxas, Oriental Mindoro  
> **Architecture:** 5 Integrated Micro-Frontends & Express.js REST Microservices connected via a Shared MySQL Database (`vikings_erp`).

---

## 🏛️ Subsystem Map & Port Allocations

All five subsystems communicate with the central database `vikings_erp` and support Single Sign-On (SSO) role navigation.

| Module # | Subsystem Name | Folder Path | Frontend Port | Backend API Port | Module Lead |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Module 1** | **Point of Sale (POS) & Kitchen Inventory** | `VikingsGrill-ERP/` | `http://localhost:5173` | `http://localhost:4000` | Michelle Saet |
| **Module 2** | **Table Reservation & Queue Management** | `reservation_queue-management/` | `http://localhost:5176` | `http://localhost:4003` | Reshallyn Mortel |
| **Module 3** | **Human Resources, Attendance & Payroll** | `vikinggrilljewel/` | `http://localhost:5177` | `http://localhost:4004` | Jewel Mabasa |
| **Module 4** | **Customer Feedback & CRM Analytics** | `customer_feedback/` | `http://localhost:5178` | `http://localhost:4005` | Ariane Dela Peña |
| **Module 5** | **Reporting, Analytics & KPI Management** | `vikings_ra_kpi_module/` | `http://localhost:5175` | `http://localhost:5001` | Jesserene Espinosa |

---

## 👥 Role-Based Access Control (RBAC) Accounts

Default credentials pre-seeded across all modules:

| Role | Name | Email | Password | Primary Module & Port |
| :--- | :--- | :--- | :--- | :--- |
| **Owner** | Michelle Saet | `owner@vikingsgrill.example` | `password123` | Master Suite (5173, 5175, 5176, 5177, 5178) |
| **Manager** | Operations Manager | `manager@vikingsgrill.example` | `password123` | POS (5173), Floor (5176), KPI (5175) |
| **Cashier** | Lead Cashier | `cashier@vikingsgrill.example` | `password123` | POS Order Processing & Receipts (5173) |
| **Kitchen Lead** | Kitchen Lead | `kitchen@vikingsgrill.example` | `password123` | Kitchen Orders & Dish Availability (5173, 5176) |
| **Reservation Staff**| Front Desk / Host | `reservation@vikingsgrill.example` | `password123` | Queue Calling & Floor Seating (5176) |
| **HR Specialist** | HR Specialist | `hr@vikingsgrill.example` | `password123` | Attendance, Timekeeping & Rosters (5177) |
| **Accountant** | Restaurant Accountant | `accounting@vikingsgrill.example` | `password123` | Payroll Processing & Financial P&L (5177, 5175) |
| **Customer** | Juan Dela Cruz | `juan@example.ph` | `password123` | Digital Menu Cart (5176) & Feedback (5178) |

---

## 🚀 Quick Start Guide

### 1. Prerequisites
- **Node.js** (v18.x or v20.x+)
- **MySQL 8.x** (Included in Laragon or standalone on port 3306)

### 2. Database Restoration
Ensure MySQL is running on `localhost:3306`, user `root`, no password. Restore the pre-configured database from the provided backup:

```bash
# Option A: MySQL Command Line
mysql -u root -e "CREATE DATABASE IF NOT EXISTS vikings_erp;"
mysql -u root vikings_erp < vikings_erp_backup.sql

# Option B: Re-seed operational sample records via Node
node seed-operational-data.js
```

### 3. Launching the Entire System
Simply double-click:
```bat
start-all.bat
```
This batch script will automatically:
1. Verify and start MySQL.
2. Launch all 5 backend APIs on ports `4000`, `4003`, `4004`, `4005`, and `5001`.
3. Launch all 5 Vite React frontends on ports `5173`, `5176`, `5177`, `5178`, and `5175`.
4. Open the Master Operations Portal at `http://localhost:5173/login`.

---

## 🔄 Cross-Module Operational Workflows

1. **Self-Service Dine-in Ordering:**
   - A customer opens `http://localhost:5176/customer` to browse the digital menu and place an order for **Table M-01**.
   - The ticket immediately enters the active Kitchen Order feed (`http://localhost:5176/management/orders`).
2. **Counter Checkout & Inventory Depletion:**
   - The Cashier opens `http://localhost:5173/pos/orders`, accepts payment, and issues a formal thermal receipt.
   - Raw ingredients (pork belly, chicken, garlic rice) are decremented from the warehouse stock ledger (`/inventory/movements`).
3. **Biometrics & Payroll Processing:**
   - Staff punches in on `http://localhost:5177/hr/attendance`.
   - The Accountant calculates basic pay, overtime, and statutory government deductions (SSS, PhilHealth, Pag-IBIG) on `http://localhost:5177/hr/payroll`.
4. **Customer Feedback & Sentiments:**
   - Dining guests submit 1-5 star ratings on `http://localhost:5178/feedback`.
5. **Executive Analytics & KPI Tracking:**
   - The Owner views the live Executive Dashboard on `http://localhost:5175/dashboard`, where gross revenue, low-stock alerts, customer satisfaction scores, and workforce attendance rates stream in real-time from the database.
