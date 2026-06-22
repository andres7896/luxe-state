"use client";

import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useTranslation } from "@/i18n/I18nProvider";

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  baseUrl?: string;
}

function getPageNumbers(currentPage: number, totalPages: number): (number | "...")[] {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }

  const pages: (number | "...")[] = [];

  // Always show first page
  pages.push(1);

  if (currentPage > 3) {
    pages.push("...");
  }

  // Pages around current
  const start = Math.max(2, currentPage - 1);
  const end = Math.min(totalPages - 1, currentPage + 1);

  for (let i = start; i <= end; i++) {
    pages.push(i);
  }

  if (currentPage < totalPages - 2) {
    pages.push("...");
  }

  // Always show last page
  pages.push(totalPages);

  return pages;
}

function buildUrl(baseUrl: string, page: number): string {
  if (!baseUrl || baseUrl === "/") return `?page=${page}`;
  // If baseUrl already has query params, append; otherwise use ?
  const separator = baseUrl.includes("?") ? "&" : "?";
  return `${baseUrl}${separator}page=${page}`;
}

export function Pagination({ currentPage, totalPages, baseUrl = "" }: PaginationProps) {
  const { t } = useTranslation();

  if (totalPages <= 1) return null;

  const pageNumbers = getPageNumbers(currentPage, totalPages);
  const hasPrev = currentPage > 1;
  const hasNext = currentPage < totalPages;

  return (
    <nav
      aria-label="Pagination"
      className="flex items-center justify-center gap-1 mt-12"
    >
      {/* Prev button */}
      {hasPrev ? (
        <Link
          href={buildUrl(baseUrl, currentPage - 1)}
          className="flex items-center gap-1 px-3 py-2 rounded-lg text-sm font-medium text-nordic-dark hover:bg-mosque/10 hover:text-mosque transition-all border border-nordic-dark/10 hover:border-mosque/30"
          aria-label={t('pagination.previousPage')}
        >
          <ChevronLeft className="w-4 h-4" />
          <span className="hidden sm:inline">{t('pagination.prev')}</span>
        </Link>
      ) : (
        <span className="flex items-center gap-1 px-3 py-2 rounded-lg text-sm font-medium text-nordic-dark/30 border border-nordic-dark/5 cursor-not-allowed select-none">
          <ChevronLeft className="w-4 h-4" />
          <span className="hidden sm:inline">{t('pagination.prev')}</span>
        </span>
      )}

      {/* Page numbers */}
      <div className="flex items-center gap-1">
        {pageNumbers.map((page, idx) =>
          page === "..." ? (
            <span
              key={`ellipsis-${idx}`}
              className="w-9 h-9 flex items-center justify-center text-nordic-muted text-sm select-none"
            >
              …
            </span>
          ) : (
            <Link
              key={page}
              href={buildUrl(baseUrl, page as number)}
              aria-label={`${t('pagination.page')} ${page}`}
              aria-current={page === currentPage ? "page" : undefined}
              className={`w-9 h-9 flex items-center justify-center rounded-lg text-sm font-medium transition-all
                ${
                  page === currentPage
                    ? "bg-mosque text-white shadow-sm shadow-mosque/30"
                    : "text-nordic-dark hover:bg-mosque/10 hover:text-mosque border border-nordic-dark/10 hover:border-mosque/30"
                }`}
            >
              {page}
            </Link>
          )
        )}
      </div>

      {/* Next button */}
      {hasNext ? (
        <Link
          href={buildUrl(baseUrl, currentPage + 1)}
          className="flex items-center gap-1 px-3 py-2 rounded-lg text-sm font-medium text-nordic-dark hover:bg-mosque/10 hover:text-mosque transition-all border border-nordic-dark/10 hover:border-mosque/30"
          aria-label={t('pagination.nextPage')}
        >
          <span className="hidden sm:inline">{t('pagination.next')}</span>
          <ChevronRight className="w-4 h-4" />
        </Link>
      ) : (
        <span className="flex items-center gap-1 px-3 py-2 rounded-lg text-sm font-medium text-nordic-dark/30 border border-nordic-dark/5 cursor-not-allowed select-none">
          <span className="hidden sm:inline">{t('pagination.next')}</span>
          <ChevronRight className="w-4 h-4" />
        </span>
      )}
    </nav>
  );
}
