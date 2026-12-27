export const formatPhone = (v: string) => (/^\d{10}$/.test(v) ? `${v.slice(0, 4)} ${v.slice(4, 7)} ${v.slice(7)}` : v);
