"use client";
import { useEffect, useRef } from "react";
import { cn } from "cn";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faSpinner,
  faTriangleExclamation,
} from "@fortawesome/free-solid-svg-icons";

type Props = {
  isOpen: boolean;
  title: string;
  children: React.ReactNode;
  confirmLabel?: string;
  isProcessing?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
};

// 削除などの「取り消せない操作」の前に表示する確認ダイアログ
// (window.confirm の代わり。デザインを揃えられて、処理中の表示もできる)
const ConfirmDialog: React.FC<Props> = (props) => {
  const {
    isOpen,
    title,
    children,
    confirmLabel = "削除する",
    isProcessing = false,
    onConfirm,
    onCancel,
  } = props;
  const cancelButtonRef = useRef<HTMLButtonElement>(null);

  // 開いたときは「キャンセル」にフォーカス (誤操作防止)、Esc キーで閉じる
  useEffect(() => {
    if (!isOpen) return;
    cancelButtonRef.current?.focus();
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !isProcessing) onCancel();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, isProcessing, onCancel]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
      onClick={() => !isProcessing && onCancel()}
    >
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirm-dialog-title"
        className="w-full max-w-sm rounded-2xl bg-white p-5 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-3 flex items-center gap-3">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-red-100 text-red-600">
            <FontAwesomeIcon icon={faTriangleExclamation} />
          </div>
          <h2 id="confirm-dialog-title" className="text-lg font-bold">
            {title}
          </h2>
        </div>
        <div className="mb-5 text-sm text-slate-600">{children}</div>
        <div className="flex justify-end gap-2">
          <button
            ref={cancelButtonRef}
            type="button"
            onClick={onCancel}
            disabled={isProcessing}
            className={cn(
              "rounded-lg px-4 py-2 text-sm font-bold",
              "border border-slate-300 text-slate-700 hover:bg-slate-50",
              "disabled:opacity-50",
            )}
          >
            キャンセル
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isProcessing}
            className={cn(
              "rounded-lg px-4 py-2 text-sm font-bold",
              "bg-red-600 text-white hover:bg-red-700",
              "disabled:opacity-60",
            )}
          >
            {isProcessing && (
              <FontAwesomeIcon icon={faSpinner} className="mr-1 animate-spin" />
            )}
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmDialog;
