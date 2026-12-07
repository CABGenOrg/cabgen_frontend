"use client";

import React from "react";
import CustomLink from "@/components/common/CustomLink";

interface StatCardProps {
  icon: React.ReactNode;
  value: number;
  label: string;
  href?: string;
  onClick?: () => void;
}

const StatCard: React.FC<StatCardProps> = ({
  icon,
  value,
  label,
  href,
  onClick,
}) => {
  const content = (
    <>
      <div className="w-12 h-12 rounded-full bg-cabgen-100 flex items-center justify-center text-white shrink-0">
        {icon}
      </div>
      <div className="min-w-0">
        <p className="text-3xl font-semibold text-foreground">{value}</p>
        <p className="text-sm text-muted-foreground">{label}</p>
      </div>
    </>
  );

  const baseClass =
    "bg-card rounded-lg shadow-md border border-border p-5 flex items-center gap-4 animate-fade-in-up";
  const interactiveClass =
    "cursor-pointer hover:bg-muted/50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cabgen-200";

  if (href) {
    return (
      <CustomLink href={href} className={`${baseClass} ${interactiveClass}`}>
        {content}
      </CustomLink>
    );
  }

  return (
    <div
      onClick={onClick}
      className={`${baseClass} ${onClick ? interactiveClass : ""}`}
    >
      {content}
    </div>
  );
};

export default StatCard;
