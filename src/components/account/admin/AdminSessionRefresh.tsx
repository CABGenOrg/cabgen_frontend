"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/providers/AuthContext";
import Loading from "@/components/common/Loading";

const AdminSessionRefresh = () => {
  const router = useRouter();
  const { user, isLoading } = useAuth();
  const hasRefreshed = useRef(false);

  useEffect(() => {
    if (isLoading) return;
    if (user?.user_role === "Admin" && !hasRefreshed.current) {
      hasRefreshed.current = true;
      router.refresh();
    } else if (user && user.user_role !== "Admin") {
      router.replace("/account");
    }
  }, [isLoading, user, router]);

  return (
    <div className="flex flex-1 items-center justify-center py-16">
      <Loading />
    </div>
  );
};

export default AdminSessionRefresh;
