const waiting = (res: object) => "pending" in res && res.pending === true;

export const savedMessage = (res: object, done: string) => {
  if ("resent" in res) return "Đã gửi lại, chờ duyệt.";
  return waiting(res) ? "Đã gửi, chờ duyệt." : done;
};

export const removedMessage = (res: object, done: string) => (waiting(res) ? "Đã gửi yêu cầu xoá, chờ duyệt." : done);
