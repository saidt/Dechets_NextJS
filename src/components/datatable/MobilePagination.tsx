"use client";

import { Box, IconButton, Typography } from "@mui/material";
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

export function MobilePagination({ page, pageSize, total, onPageChange }: MobilePaginationProps) {
  const lastPage = Math.max(0, Math.ceil(total / pageSize) - 1);
  const isFirst = page <= 0;
  const isLast = page >= lastPage;

  return (
    <Box sx={{ display: "flex", alignItems: "center", px: 0.5 }}>
      <IconButton size="small" color="primary" onClick={() => onPageChange(0)} disabled={isFirst} aria-label="Première page"><FirstPageIcon /></IconButton>
      <IconButton size="small" color="primary" onClick={() => onPageChange(page - 1)} disabled={isFirst} aria-label="Page précédente"><ChevronLeftIcon /></IconButton>
      <Typography variant="body2" sx={{ flex: 1, textAlign: "center" }}>
        Page {total === 0 ? 0 : page + 1} / {total === 0 ? 0 : lastPage + 1} · {total} ligne{total > 1 ? "s" : ""}
      </Typography>
      <IconButton size="small" color="primary" onClick={() => onPageChange(page + 1)} disabled={isLast} aria-label="Page suivante"><ChevronRightIcon /></IconButton>
      <IconButton size="small" color="primary" onClick={() => onPageChange(lastPage)} disabled={isLast} aria-label="Dernière page"><LastPageIcon /></IconButton>
    </Box>
  );
}