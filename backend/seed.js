require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const Permission = require("./models/Permission");
const Role = require("./models/Role");
const User = require("./models/User");

const PERMISSIONS = [
  ["users:read", "Xem danh sách và chi tiết người dùng"],
  ["users:create", "Tạo người dùng"],
  ["users:update", "Sửa thông tin, khóa/mở khóa người dùng"],
  ["users:delete", "Xóa người dùng"],
  ["roles:read", "Xem role và quyền của role"],
  ["roles:create", "Tạo role"],
  ["roles:update", "Sửa role, thay bộ quyền của role"],
  ["roles:delete", "Xóa role"],
  ["roles:assign", "Gán / gỡ role cho người dùng"],
  ["permissions:read", "Xem danh mục quyền"],
].map(([code, description]) => ({
  code,
  resource: code.split(":")[0],
  action: code.split(":")[1],
  description,
}));

const ROLES = [
  {
    code: "super-admin",
    name: "Quản trị viên tối cao",
    description: "Toàn quyền quản trị hệ thống",
    isSystem: true,
    permissions: PERMISSIONS.map((p) => p.code),
  },
  {
    code: "user-manager",
    name: "Quản lý người dùng",
    description: "Quản lý tài khoản và gán vai trò phù hợp",
    isSystem: true,
    permissions: ["users:read", "users:create", "users:update", "roles:read", "roles:assign", "permissions:read"],
  },
  {
    code: "auditor",
    name: "Kiểm toán viên",
    description: "Chỉ xem danh sách người dùng, vai trò và quyền",
    isSystem: true,
    permissions: ["users:read", "roles:read", "permissions:read"],
  },
  {
    code: "member",
    name: "Thành viên",
    description: "Người dùng thông thường, chỉ xem hồ sơ cá nhân",
    isSystem: true,
    permissions: [],
  },
  {
    code: "tro-giang",
    name: "Trợ giảng",
    description: "Vai trò tùy chỉnh hỗ trợ xem danh sách người dùng và vai trò",
    isSystem: false,
    permissions: ["users:read", "roles:read"],
  },
];

// Thứ tự tạo: Phạm Mạnh Hùng tạo sau cùng để đứng đầu danh sách mặc định (sort=-createdAt)
const USERS = [
  { email: "an.nguyen@sis.hust.edu.vn", fullName: "Nguyễn Văn An", phone: "+84901000001", password: "Member@2026", roles: ["member"] },
  { email: "binh.tran@sis.hust.edu.vn", fullName: "Trần Thị Bình", phone: "+84901000002", password: "Member@2026", roles: ["member"] },
  { email: "minh.le@sis.hust.edu.vn", fullName: "Lê Hoàng Minh", phone: "+84901000003", password: "Member@2026", roles: ["member"] },
  { email: "lan.nguyen@sis.hust.edu.vn", fullName: "Nguyễn Thị Lan", phone: "+84901000004", password: "Member@2026", roles: ["member"] },
  { email: "viet.hoang@sis.hust.edu.vn", fullName: "Hoàng Quốc Việt", phone: "+84901000005", password: "Member@2026", status: "locked", roles: ["member"] },
  { email: "gv.member@hust.edu.vn", fullName: "Giảng viên (Member)", phone: null, password: "GvMember@2026", roles: ["member"] },
  { email: "gv.auditor@hust.edu.vn", fullName: "Giảng viên (Auditor)", phone: null, password: "GvAuditor@2026", roles: ["auditor"] },
  { email: "gv.manager@hust.edu.vn", fullName: "Giảng viên (Manager)", phone: null, password: "GvManager@2026", roles: ["user-manager"] },
  { email: "gv.admin@hust.edu.vn", fullName: "Giảng viên (Admin)", phone: null, password: "GvAdmin@2026", roles: ["super-admin"] },
  { email: "20235283@sis.hust.edu.vn", fullName: "Đỗ Đức Cường", phone: "+84912352830", password: "Member@2026", roles: ["member"] },
  { email: "202416610@sis.hust.edu.vn", fullName: "Vũ Tiến Thành", phone: "+84912416610", password: "Member@2026", roles: ["tro-giang"] },
  { email: "202416137@sis.hust.edu.vn", fullName: "Vũ Hoà Bình", phone: "+84912416137", password: "Auditor@2026", roles: ["auditor"] },
  { email: "202416200@sis.hust.edu.vn", fullName: "Lý Công Hiếu", phone: "+84912416200", password: "Manager@2026", roles: ["user-manager"] },
  { email: "202416505@sis.hust.edu.vn", fullName: "Phạm Mạnh Hùng", phone: "+84912416505", password: "Admin@2026", roles: ["super-admin"] },
];

async function runSeed() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    await Promise.all([Permission.deleteMany({}), Role.deleteMany({}), User.deleteMany({})]);
    await Promise.all([Permission.init(), Role.init(), User.init()]);

    await Permission.insertMany(PERMISSIONS);
    const roles = await Role.insertMany(ROLES);
    const roleId = Object.fromEntries(roles.map((r) => [r.code, r._id]));

    for (const u of USERS) {
      await User.create({
        email: u.email,
        fullName: u.fullName,
        phone: u.phone ?? null,
        status: u.status || "active",
        passwordHash: await bcrypt.hash(u.password, 10),
        roles: u.roles.map((code) => roleId[code]),
      });
    }

    console.log(`Đã tạo ${PERMISSIONS.length} quyền, ${roles.length} role, ${USERS.length} người dùng.`);
  } catch (err) {
    console.error("Seed lỗi:", err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

runSeed();
