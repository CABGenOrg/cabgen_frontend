"use client";

import React from "react";

interface StatCardProps {
  icon: React.ReactNode;
  value: number;
  label: string;
  onClick?: () => void;
}

const StatCard: React.FC<StatCardProps> = ({ icon, value, label, onClick }) => (
  <div
    onClick={onClick}
    className={`bg-card rounded-lg shadow-md border border-border p-5 flex items-center gap-4 animate-fade-in-up ${
      onClick ? "cursor-pointer hover:bg-muted/50 transition-colors" : ""
    }`}
  >
    <div className="w-12 h-12 rounded-full bg-cabgen-100 flex items-center justify-center text-white shrink-0">
      {icon}
    </div>
    <div className="min-w-0">
      <p className="text-3xl font-semibold text-foreground">{value}</p>
      <p className="text-sm text-muted-foreground">{label}</p>
    </div>
  </div>
);

export default StatCard;
