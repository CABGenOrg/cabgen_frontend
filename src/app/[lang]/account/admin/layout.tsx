import React from "react";
import { notFound } from "next/navigation";
import { getServerAuthState } from "@/lib/serverAuth";
import AdminSessionRefresh from "@/components/account/admin/AdminSessionRefresh";

const AdminLayout = async ({
  children,
}: {
  children: React.ReactNode;
}) => {
  const authState = await getServerAuthState();
  if (authState.status === "needs_refresh") {
    return <AdminSessionRefresh />;
  }
  if (
    authState.status !== "authenticated" ||
    authState.user.user_role !== "Admin"
  ) {
    notFound();
  }
  return <>{children}</>;
};

export default AdminLayout;
