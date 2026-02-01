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
    <Card
      onClick={handleClick}
      className="group cursor-pointer h-full flex flex-col hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200"
    >
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-3">
          <h3 className="text-lg font-bold text-zinc-900 flex-1 line-clamp-2 group-hover:text-zinc-700 transition-colors">
            {title}
          </h3>
          <div className="flex items-center gap-2 flex-shrink-0">
            {canEditOrDelete && (
              <div className="flex items-center gap-1">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={handleEdit}
                  className="h-7 w-7"
                  title="Edit listing"
                  aria-label="Edit listing"
                >
                  <Edit className="h-4 w-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={handleDelete}
                  className="h-7 w-7 text-red-600 hover:text-red-700 hover:bg-red-50"
                  title="Delete listing"
                  aria-label="Delete listing"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            )}
            <Badge variant="outline" className={`capitalize ${priorityColors[priority]}`}>
              {priority}
            </Badge>
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="flex-1 pb-3">
        <p className="text-zinc-600 text-sm leading-relaxed mb-4 line-clamp-3">
          {description}
        </p>
        
        {/* Categories */}
        {category.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {category.slice(0, 3).map((cat, idx) => (
              <Badge key={idx} variant="secondary" className="bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-100">
                {cat}
              </Badge>
            ))}
            {category.length > 3 && (
              <Badge variant="secondary" className="bg-blue-50 text-blue-600 border-blue-200">
                +{category.length - 3}
              </Badge>
            )}
          </div>
        )}
      </CardContent>
      
      <CardFooter className="pt-4 border-t border-zinc-100">
        <div className="flex items-center justify-between w-full">
          <span className="text-zinc-500 font-medium text-xs">{formatDate(createdAt)}</span>
          {canToggleStatus && (
            <div className="flex items-center gap-1.5">
              <span className={`text-xs font-medium ${isActive ? 'text-green-600' : 'text-zinc-500'}`}>
                {isActive ? 'Active' : 'Inactive'}
              </span>
              <button
                onClick={handleToggleStatus}
                disabled={isToggling}
                className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-1 ${
                  isActive
                    ? 'bg-green-500'
                    : 'bg-zinc-300'
                } ${isToggling ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
                title={isActive ? 'Click to deactivate' : 'Click to activate'}
                aria-label={isActive ? 'Deactivate listing' : 'Activate listing'}
              >
                <span
                  className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${
                    isActive ? 'translate-x-5' : 'translate-x-0.5'
                  }`}
                />
              </button>
            </div>
          )}
        </div>
      </CardFooter>
    </Card>
  );
}

