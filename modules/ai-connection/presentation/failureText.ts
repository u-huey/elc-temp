import type { McpFailure } from "../infrastructure/mcpApi";

export const FAILURE_TEXT: Record<McpFailure, { title: string; detail: string }> = {
  gone: {
    title: "Yêu cầu không còn hiệu lực",
    detail: "Yêu cầu không tồn tại, đã dùng hoặc đã hết hạn. Quay lại ứng dụng AI và bấm kết nối lần nữa.",
  },
  off: {
    title: "Kết nối AI đang tắt",
    detail: "Máy chủ chưa bật kết nối AI. Hỏi kỹ thuật ELC rồi kết nối lại.",
  },
  "signed-out": {
    title: "Phiên đăng nhập đã hết hạn",
    detail: "Tải lại trang để đăng nhập, rồi làm tiếp.",
  },
  forbidden: {
    title: "Tài khoản này không kết nối được",
    detail: "Chỉ nhân viên và quản trị viên ELC dùng được kết nối AI.",
  },
  refused: {
    title: "Máy chủ không nhận lựa chọn này",
    detail: "Quyền gửi đề xuất có thể đang tắt. Bỏ tích ô đó rồi bấm lại; nếu vẫn lỗi, báo kỹ thuật ELC.",
  },
  unavailable: {
    title: "Chưa kết nối được máy chủ",
    detail: "Đợi một lát rồi thử lại. Nếu vẫn lỗi, báo kỹ thuật ELC.",
  },
};
