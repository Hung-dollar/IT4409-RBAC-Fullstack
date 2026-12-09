# Fullstack RBAC – Quản lý Người dùng & Phân quyền (IT4409)

Ứng dụng web Fullstack quản lý người dùng và phân quyền theo vai trò (RBAC) sử dụng Node.js/Express/MongoDB ở Backend và React (CDN)/Axios ở Frontend.

## Cấu trúc thư mục

```
IT4409-RBAC-Fullstack/
├── backend/
│   ├── .env.example
│   ├── package.json
│   ├── server.js
│   ├── seed.js
│   ├── middleware/auth.js
│   ├── models/{Permission,Role,User}.js
│   ├── routes/{auth,users,roles,permissions}.js
│   ├── utils/{http,rbac}.js
│   └── tests/unit-check.js
├── frontend/
│   └── index.html
├── postman/
│   └── RBAC_Fullstack.postman_collection.json
└── docs/
    ├── DEPLOY_AND_REPORT_GUIDE.md
```

## Chạy ở máy local

1. Cài đặt Backend:
   ```bash
   cd backend
   npm install
   cp .env.example .env
   ```
   Cập nhật `MONGODB_URI`, `JWT_SECRET`, `CORS_ORIGINS` trong `.env`.
2. Tạo dữ liệu mẫu:
   ```bash
   node seed.js
   ```
3. Khởi động Backend:
   ```bash
   npm start
   ```
4. Mở `frontend/index.html` bằng VS Code Live Server (`http://127.0.0.1:5500` hoặc `http://localhost:5500`).
