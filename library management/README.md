# 📚 SmartLibrary

SmartLibrary is a modern, frontend-based Library Inventory & Circulation Management System built using HTML, CSS, and Vanilla JavaScript.

It demonstrates advanced state management, stock-based inventory logic, fine calculation, and resilient localStorage handling — all without external frameworks.

---


## 🧠 Project Overview

SmartLibrary is designed to simulate a real-world institutional library system.  
It includes stock tracking, circulation management, overdue detection, fine computation, and administrative controls.

This project focuses heavily on business logic implementation and clean frontend architecture.

---

## ✨ Key Features

### 📦 Inventory Management
- Add / Edit / Soft Delete Books
- Stock-based system (Total Copies + Available Copies)
- Duplicate ISBN prevention
- Real-time stock updates

### 👤 Member Management
- Add / Edit / Soft Delete Members
- Duplicate Student ID protection
- Member-level borrowing & overdue tracking
- Automatic fine calculation (₹5/day)

### 🔄 Circulation Management
- Issue Book (Stock decreases automatically)
- Return Book (Stock increases automatically)
- Overdue detection (ISO date-based comparison)
- Fine calculation & tracking
- Circulation history preserved (no hard deletion)

### 🔔 Smart Notifications
- Dynamic overdue notification badge
- One-click navigation to overdue circulation
- Auto-scroll & highlight of overdue records

### 📊 Dashboard Insights
- Total Books
- Active Circulation Count
- Overdue Records
- Member-level dues overview

### 📁 CSV Export
- Export circulation records
- Clean formatting
- Excel-compatible

### 🛡 Resilience & Data Safety
- `safeParse()` prevents localStorage crash
- Handles corrupted data gracefully
- Soft-delete preserves historical records
- Empty-state handling across tables

---

## 🏗 Architecture Highlights

- Single centralized `app` object
- Modular render methods (`renderAll()`, `renderStats()`, etc.)
- Clean separation of concerns
- O(n) rendering logic for performance
- No global variable pollution
- Production-style state management

---

## 🧪 Edge Case Handling

- Prevents issuing when stock is 0
- Prevents duplicate ISBN / Student ID
- Prevents negative stock
- Prevents corrupted localStorage crashes
- Handles empty states gracefully

---

## ⚙️ Tech Stack

- HTML5
- CSS3 (Responsive Layout)
- Vanilla JavaScript (ES6)
- LocalStorage (Client-side persistence)

---

## 📌 Limitations

- Client-side only (No backend)
- Single-device storage
- No authentication system
- Data can be modified via browser DevTools

> Designed intentionally as a frontend architecture demonstration project.

---



## 📈 Portfolio Value

SmartLibrary demonstrates:

- Real-world business logic implementation
- State management without frameworks
- Inventory tracking system
- Financial calculation logic
- UI/UX polish and interaction design
- Defensive programming techniques

---



## 📬 Author

Built by ProjectBro

---
