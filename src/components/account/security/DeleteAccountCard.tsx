"use client";

import React, { useState } from "react";
import { AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import Modal from "@/components/common/Modal";
import Message from "@/components/common/Message";
import CustomLink from "@/components/common/CustomLink";
import LoadingButton from "@/components/forms/LoadingButton";
import { formatApiError } from "@/utils/formatApiError";
import { useDeleteProfileMutation } from "@/redux/services/users/usersService";

interface DeleteAccountCardProps {
  isNetworkMember: boolean;
  dict: {
    deleteAccount: string;
    deleteAccountDescription: string;
    deleteConfirm: string;
    deleteNetworkImportanceTitle: string;
    deleteNetworkImportance: string;
    deleteNetworkBlocked: string;
    contact: string;
    cancel: string;
    delete: string;
  };
  errorsDict: Record<string, string>;
}

const DeleteAccountCard: React.FC<DeleteAccountCardProps> = ({
  isNetworkMember,
  dict,
  errorsDict,
}) => {
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteProfile, { isLoading: deleting, error: deleteError }] =
    useDeleteProfileMutation();

  const handleDelete = async () => {
    try {
      await deleteProfile().unwrap();
      window.location.href = "/";
    } catch {}
  };

  const errorMessage = formatApiError(deleteError, errorsDict);

  return (
    <>
      <div className="bg-card rounded-lg shadow-md border border-red-200 p-6">
        <h2 className="text-lg font-medium mb-1 text-red-600">
          {dict.deleteAccount}
        </h2>
        <p className="text-sm text-muted-foreground mb-4">
          {dict.deleteAccountDescription}
        </p>

        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => setShowDeleteModal(true)}
            className="bg-red-600 hover:bg-red-700 rounded-lg py-2 px-6 text-base text-white transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400 focus-visible:ring-offset-2"
          >
            {dict.deleteAccount}
          </button>
        </div>
      </div>

      <Modal
        open={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        title={dict.deleteAccount}
      >
        <div className="flex items-start gap-4">
          <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center shrink-0">
            <AlertTriangle size={20} className="text-red-600" />
          </div>
          {isNetworkMember ? (
            <div className="flex flex-col gap-3">
              <p className="text-foreground font-medium">
                {dict.deleteNetworkImportanceTitle}
              </p>
              <p className="text-muted-foreground text-sm">
                {dict.deleteNetworkImportance}
              </p>
              <p className="text-muted-foreground text-sm">
                {dict.deleteNetworkBlocked}
              </p>
            </div>
          ) : (
            <div>
              <p className="text-foreground font-medium mb-1">
                {dict.deleteAccount}
              </p>
              <p className="text-muted-foreground text-sm">
                {dict.deleteConfirm}
              </p>
            </div>
          )}
        </div>

        <div className="flex justify-end gap-3 mt-6">
          <Button
            type="button"
            variant="outline"
            onClick={() => setShowDeleteModal(false)}
            className="px-6 py-2 text-base"
          >
            {dict.cancel}
          </Button>
          {isNetworkMember ? (
            <CustomLink
              href="/contact"
              className="bg-cabgen-200 hover:bg-cabgen-100 rounded-lg py-2 px-6 text-base text-white transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cabgen-200 focus-visible:ring-offset-2 inline-flex items-center"
            >
              {dict.contact}
            </CustomLink>
          ) : (
            <LoadingButton
              className="bg-red-600 hover:bg-red-700 rounded-lg py-2 px-6 text-base text-white transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400 focus-visible:ring-offset-2"
              onClick={handleDelete}
              loading={deleting}
            >
              {dict.delete}
            </LoadingButton>
          )}
        </div>

        {!isNetworkMember && errorMessage && (
          <div className="mt-4">
            <Message msg={errorMessage} type="error" />
          </div>
        )}
      </Modal>
    </>
  );
};

export default DeleteAccountCard;
