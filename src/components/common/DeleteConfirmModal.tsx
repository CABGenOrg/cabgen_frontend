"use client";

import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import Modal from "@/components/common/Modal";
import LoadingButton from "@/components/forms/LoadingButton";
import Message from "@/components/common/Message";

interface DeleteConfirmModalProps {
  open: boolean;
  onClose: () => void;
  entityName: string;
  onDelete: () => void;
  deleting: boolean;
  error?: string | null;
  dict: {
    delete: string;
    cancel: string;
    deleteConfirm: string;
  };
}

const DeleteConfirmModal: React.FC<DeleteConfirmModalProps> = ({
  open,
  onClose,
  entityName,
  onDelete,
  deleting,
  error,
  dict,
}) => (
  <Modal open={open} onClose={onClose} title={dict.delete}>
    <div className="flex items-start gap-4">
      <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center shrink-0">
        <Trash2 size={20} className="text-red-600" />
      </div>
      <div>
        <p className="text-foreground font-medium mb-1">{dict.delete}</p>
        <p className="text-muted-foreground text-sm">
          {dict.deleteConfirm.replace("{name}", entityName)}
        </p>
      </div>
    </div>
    <div className="flex items-center justify-end gap-3 mt-6">
      <Button
        type="button"
        variant="outline"
        onClick={onClose}
        className="px-6 py-2 text-base"
      >
        {dict.cancel}
      </Button>
      <LoadingButton
        type="button"
        className="bg-red-600 hover:bg-red-700 rounded-lg px-6 py-2 text-base text-white transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400 focus-visible:ring-offset-2"
        onClick={onDelete}
        loading={deleting}
      >
        {dict.delete}
      </LoadingButton>
    </div>
    {error && typeof error === "string" && error !== "undefined" && (
      <div className="mt-4">
        <Message msg={error} type="error" />
      </div>
    )}
  </Modal>
);

export default DeleteConfirmModal;
