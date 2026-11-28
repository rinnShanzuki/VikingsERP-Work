@echo off
TITLE VikingsERP Master Launcher
COLOR 0A

set "ROOT_DIR=%~dp0"
if "%ROOT_DIR:~-1%"=="\" set "ROOT_DIR=%ROOT_DIR:~0,-1%"

echo ====================================================================
echo             VIKINGS GRILL ERP - MASTER SYSTEM LAUNCHER
echo             Roxas, Oriental Mindoro - Capstone Project
echo ====================================================================
echo.

:: 1. Ensure MySQL is running
tasklist /FI "IMAGENAME eq mysqld.exe" 2>NUL | find /I /N "mysqld.exe">NUL
if "%ERRORLEVEL%"=="0" (
    echo [OK] MySQL Server is already running.
) else (
    echo [..] Starting MySQL Server via Laragon...
    if exist "C:\laragon\bin\mysql\mysql-8.4.3-winx64\bin\mysqld.exe" (
        start "" /B "C:\laragon\bin\mysql\mysql-8.4.3-winx64\bin\mysqld.exe" --defaults-file="C:\laragon\bin\mysql\mysql-8.4.3-winx64\my.ini"
        timeout /t 3 /nobreak >nul
        echo [OK] MySQL Server started on port 3306.
    ) else (
        echo [WARNING] Laragon MySQL not found at default path. Please ensure MySQL is running on port 3306.
    )
)

echo.
echo Launching all 5 ERP subsystems on dedicated ports...
echo.

:: Module 1: POS & Kitchen Inventory (Michelle Saet)
echo [1/5] Starting POS & Inventory (API: 4000, Web: 5173)...
start "VikingsERP POS & Inventory Backend (Port 4000)" cmd /k "cd /d ""%ROOT_DIR%\VikingsGrill-ERP\backend"" && npm run dev"
start "VikingsERP POS & Inventory Frontend (Port 5173)" cmd /k "cd /d ""%ROOT_DIR%\VikingsGrill-ERP\frontend"" && npm run dev"

:: Module 2: Reservation & Queue Management (Reshallyn Mortel)
echo [2/5] Starting Reservation & Queue (API: 4003, Web: 5176)...
start "VikingsERP Reservation & Queue Backend (Port 4003)" cmd /k "cd /d ""%ROOT_DIR%\reservation_queue-management\backend"" && npm run dev"
start "VikingsERP Reservation & Queue Frontend (Port 5176)" cmd /k "cd /d ""%ROOT_DIR%\reservation_queue-management\frontend"" && npm run dev"

:: Module 3: HR, Payroll, Accounting & Finance (Jewel Mabasa)
echo [3/5] Starting HR & Accounting (API: 4004, Web: 5177)...
start "VikingsERP HR & Accounting Backend (Port 4004)" cmd /k "cd /d ""%ROOT_DIR%\vikinggrilljewel\backend"" && npm run dev"
start "VikingsERP HR & Accounting Frontend (Port 5177)" cmd /k "cd /d ""%ROOT_DIR%\vikinggrilljewel\frontend"" && npm run dev"

:: Module 4: Customer Feedback & CRM (Ariane Dela Peña)
echo [4/5] Starting Customer Feedback & CRM (API: 4005, Web: 5178)...
start "VikingsERP Customer Feedback Backend (Port 4005)" cmd /k "cd /d ""%ROOT_DIR%\customer_feedback\backend"" && npm run dev"
start "VikingsERP Customer Feedback Frontend (Port 5178)" cmd /k "cd /d ""%ROOT_DIR%\customer_feedback\frontend"" && npm run dev"

:: Module 5: Reporting & KPI Analytics (Jesserene Espinosa)
echo [5/5] Starting Reporting & KPI Suite (API: 5001, Web: 5175)...
start "VikingsERP Reporting & KPI Backend (Port 5001)" cmd /k "cd /d ""%ROOT_DIR%\vikings_ra_kpi_module\backend"" && npm run dev"
start "VikingsERP Reporting & KPI Frontend (Port 5175)" cmd /k "cd /d ""%ROOT_DIR%\vikings_ra_kpi_module\frontend"" && npm run dev"

echo.
echo ====================================================================
echo  ALL 5 SUBSYSTEMS ARE RUNNING!
echo.
echo  Access Points:
echo    1. POS & Inventory (Master Portal):  http://localhost:5173
echo    2. Reservation & Queue Portal:      http://localhost:5176
echo    3. HR & Accounting Portal:          http://localhost:5177
echo    4. Customer Feedback & CRM:         http://localhost:5178
echo    5. Executive KPI & Analytics:       http://localhost:5175
echo.
echo  Shared MySQL Database:                vikings_erp (33 tables)
echo  Default Login for all portals:        owner@vikingsgrill.example / password123
echo ====================================================================
echo.

:: Open Master Portal in Default Browser
timeout /t 5 /nobreak >nul
start http://localhost:5173/login

pause
