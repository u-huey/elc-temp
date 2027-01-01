import { Badge } from "@/shared/components/rex/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/shared/components/rex/ui/table";

import { VIA_AI_LABEL } from "../../application/changeList";
import type { ReleaseRow } from "../../application/redirectDiff";

export function ReleaseTable({ rows }: { rows: ReleaseRow[] }) {
  if (rows.length === 0) return <p className="text-sm text-muted-foreground">Nháp trống.</p>;
  return (
    <>
      <ul aria-label="Dòng nháp" className="flex flex-col gap-4 text-sm @3xl:hidden">
        {rows.map((row) => (
          <li key={row.from} className="flex min-w-0 flex-col gap-0.5 break-all">
            <span className="font-mono text-xs">{row.from}</span>
            {row.viaAi && <Badge variant="outline" className="font-normal">{VIA_AI_LABEL}</Badge>}
            <span>Hành động: {row.action}</span>
            <span>Đến: {row.to}</span>
            <span>Hiện tại: {row.current}</span>
            {row.note && <span className="text-muted-foreground">{row.note}</span>}
          </li>
        ))}
      </ul>
      <div className="hidden @3xl:block">
        <Table aria-label="Dòng nháp" className="table-fixed">
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              {["Từ", "Hành động", "Đến", "Hiện tại"].map((head) => (
                <TableHead key={head} className="font-normal text-muted-foreground">{head}</TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((row) => (
              <TableRow key={row.from} className="hover:bg-transparent">
                <TableCell className="font-mono text-xs break-all whitespace-normal">{row.from}</TableCell>
                <TableCell className="break-words whitespace-normal">
                  {row.action}
                  {row.viaAi && <Badge variant="outline" className="ml-2 font-normal">{VIA_AI_LABEL}</Badge>}
                  {row.note && <span className="block text-xs text-muted-foreground">{row.note}</span>}
                </TableCell>
                <TableCell className="font-mono text-xs break-all whitespace-normal">{row.to}</TableCell>
                <TableCell className="font-mono text-xs break-all whitespace-normal">{row.current}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </>
  );
}
