"use client";

import React from "react";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Edit, Trash2 } from "lucide-react";

interface ListingCardProps {
  id: string;
  title: string;
  description: string;
  category?: string[];
  priority: 'low' | 'medium' | 'high' | 'urgent';
  budgetRange?: string;
  timeline?: string;
  proposalsCount?: number;
  viewsCount?: number;
  status: string;
  createdAt: string;
  userId?: string;
  currentUserId?: string;
  userEmail?: string;
  userRole?: string;
  onClick?: (id: string) => void;
  onEdit?: (id: string) => void;
  onDelete?: (id: string) => void;
  onToggleStatus?: (id: string, newStatus: string) => void;
}

const priorityColors = {
  low: 'bg-blue-50 text-blue-700 border-blue-200',
  medium: 'bg-amber-50 text-amber-700 border-amber-200',
  high: 'bg-orange-50 text-orange-700 border-orange-200',
  urgent: 'bg-red-50 text-red-700 border-red-200',
};

export function ListingCard({
  id,
  title,
  description,
  category = [],
  priority,
  budgetRange,
  timeline,
  proposalsCount = 0,
  viewsCount = 0,
  status,
  createdAt,
  userId,
  currentUserId,
  userEmail,
  userRole,
  onClick,
  onEdit,
  onDelete,
  onToggleStatus,
}: ListingCardProps) {
  const [isToggling, setIsToggling] = React.useState(false);

  const handleClick = () => {
    if (onClick) {
      onClick(id);
    }
  };

  const handleEdit = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onEdit) {
      onEdit(id);
    }
  };

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onDelete) {
      onDelete(id);
    }
  };

  const handleToggleStatus = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!onToggleStatus || isToggling) return;

    setIsToggling(true);
    try {
      // Toggle between 'active' and 'draft' (inactive)
      const newStatus = status === 'active' ? 'draft' : 'active';
      await onToggleStatus(id, newStatus);
    } catch (error) {
      console.error('Error toggling status:', error);
    } finally {
      setIsToggling(false);
    }
  };

  // Check if current user is the owner (customer)
  // Edit/Delete is ONLY for customers who created the listing (not vendors, not superadmins)
  const isOwner = userId === currentUserId && userRole === "customer";
  const canEditOrDelete = isOwner && userRole === "customer";
  // Toggle status is ONLY for customers who created the listing (not vendors, not superadmins)
  const canToggleStatus = isOwner && userRole === "customer";
  const isActive = status === 'active';

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - date.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays} days ago`;
    if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
    return date.toLocaleDateString();
  };

  return (
    <div
      onClick={handleClick}
      className="group relative h-full flex flex-col bg-white rounded-3xl border border-zinc-200/60 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 overflow-hidden"
    >
      {/* Premium Gradient Top Border */}
      <div className={`h-1.5 w-full bg-gradient-to-r ${priority === 'urgent' ? 'from-red-500 to-orange-500' :
          priority === 'high' ? 'from-orange-400 to-amber-400' :
            priority === 'medium' ? 'from-blue-500 to-teal-400' :
              'from-zinc-400 to-zinc-200'
        }`} />

      <div className="p-6 pb-4 flex-1 flex flex-col">
        <div className="flex items-start justify-between gap-4 mb-4">
          <div className="flex-1 min-w-0">
            <h3 className="text-xl font-black text-zinc-900 leading-tight tracking-tightest line-clamp-2 group-hover:text-blue-600 transition-colors">
              {title}
            </h3>
          </div>
          <div className="flex items-center gap-1.5 flex-shrink-0">
            {canEditOrDelete && (
              <div className="flex items-center gap-1">
                <button
                  onClick={handleEdit}
                  className="p-1.5 hover:bg-zinc-100 rounded-lg transition-colors text-zinc-400 hover:text-zinc-900"
                  title="Edit listing"
                >
                  <Edit className="h-4 w-4" />
                </button>
                <button
                  onClick={handleDelete}
                  className="p-1.5 hover:bg-red-50 rounded-lg transition-colors text-zinc-400 hover:text-red-600"
                  title="Delete listing"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            )}
            <span className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-widest border ${priorityColors[priority]}`}>
              {priority}
            </span>
          </div>
        </div>

        <p className="text-zinc-500 text-sm leading-relaxed mb-6 line-clamp-3 font-medium">
          {description}
        </p>

        <div className="mt-auto flex flex-wrap gap-2">
          {category.slice(0, 3).map((cat, idx) => (
            <span key={idx} className="px-3 py-1 bg-zinc-100 text-zinc-600 text-[11px] font-bold rounded-lg border border-transparent hover:border-zinc-200 transition-colors">
              {cat}
            </span>
          ))}
          {category.length > 3 && (
            <span className="px-2 py-1 bg-white text-zinc-400 text-[11px] font-bold rounded-lg border border-zinc-100 italic">
              +{category.length - 3} more
            </span>
          )}
        </div>
      </div>

      <div className="px-6 py-4 bg-zinc-50/50 border-t border-zinc-100 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-zinc-300" />
          <span className="text-zinc-400 font-bold text-[10px] uppercase tracking-wider">{formatDate(createdAt)}</span>
        </div>

        {canToggleStatus && (
          <div className="flex items-center gap-3">
            <span className={`text-[10px] font-black uppercase tracking-widest ${isActive ? 'text-emerald-600' : 'text-zinc-400'}`}>
              {isActive ? 'Live' : 'Hidden'}
            </span>
            <button
              onClick={handleToggleStatus}
              disabled={isToggling}
              className={`relative inline-flex h-5 w-10 items-center rounded-full transition-all focus:outline-none ${isActive ? 'bg-emerald-500 shadow-[0_0_12px_rgba(16,185,129,0.3)]' : 'bg-zinc-300'
                } ${isToggling ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer hover:scale-105 active:scale-95'}`}
            >
              <span
                className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-all shadow-sm ${isActive ? 'translate-x-5.5' : 'translate-x-1'
                  }`}
              />
            </button>
          </div>
        )}
      </div>
    </div>
  );

}

