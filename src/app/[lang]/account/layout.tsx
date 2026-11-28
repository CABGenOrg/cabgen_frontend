import React, { Suspense } from "react";
import AccountShell from "@/components/account/AccountShell";
import Loading from "@/components/common/Loading";

const AccountLayout = ({ children }: { children: React.ReactNode }) => {
  return (
    <Suspense
      fallback={
        <div className="flex flex-1 items-center justify-center py-16">
          <Loading />
        </div>
      }
    >
      <AccountShell>{children}</AccountShell>
    </Suspense>
  );
};

export default AccountLayout;
