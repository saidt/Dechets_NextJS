"use client";

import { Box, IconButton, Tooltip, Typography } from "@mui/material";
import FirstPageIcon from "@mui/icons-material/FirstPage";
import ChevronLeftIcon from "@mui/icons-material/ChevronLeft";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import LastPageIcon from "@mui/icons-material/LastPage";

interface MobilePaginationProps {
  page: number;          // 0-based, like tableState.page
  pageSize: number;
  total: number;
  onPageChange: (page: number) => void;   // 0-based
}

/** A page button with its name as tooltip (long press on a phone); the span lets the
 *  tooltip work on a disabled button too. */
function PageButton({ tip, onClick, disabled, children }: { tip: string; onClick: () => void; disabled: boolean; children: React.ReactNode }) {
  return (
    <Tooltip title={tip}>
      <span>
        <IconButton size="small" color="primary" onClick={onClick} disabled={disabled} aria-label={tip}>{children}</IconButton>
      </span>
    </Tooltip>
  );
}

export function MobilePagination({ page, pageSize, total, onPageChange }: MobilePaginationProps) {
  const lastPage = Math.max(0, Math.ceil(total / pageSize) - 1);
  const isFirst = page <= 0;
  const isLast = page >= lastPage;

  return (
    <Box sx={{ display: "flex", alignItems: "center", px: 0.5 }}>
      <PageButton tip="Première page" onClick={() => onPageChange(0)} disabled={isFirst}><FirstPageIcon /></PageButton>
      <PageButton tip="Page précédente" onClick={() => onPageChange(page - 1)} disabled={isFirst}><ChevronLeftIcon /></PageButton>
      <Typography variant="body2" sx={{ flex: 1, textAlign: "center" }}>
        Page {total === 0 ? 0 : page + 1} / {total === 0 ? 0 : lastPage + 1} · {total} ligne{total > 1 ? "s" : ""}
      </Typography>
      <PageButton tip="Page suivante" onClick={() => onPageChange(page + 1)} disabled={isLast}><ChevronRightIcon /></PageButton>
      <PageButton tip="Dernière page" onClick={() => onPageChange(lastPage)} disabled={isLast}><LastPageIcon /></PageButton>
    </Box>
  );
}