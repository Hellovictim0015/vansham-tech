"use client";

import React from "react";
import { motion } from "motion/react";
import { Briefcase, Calendar, Repeat, User } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";

interface MemberCardProps {
  name: string;
  relation?: string;
  birthYear?: string;
  deathYear?: string;
  profession?: string;
  imageUrl?: string;
  gender: "male" | "female" | "other";
  onAction?: () => void;
}

export default function MemberCard({
  name,
  relation,
  birthYear,
  deathYear,
  profession,
  imageUrl,
  gender,
  onAction,
}: MemberCardProps) {
  const initials = name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2);
  const isMale = gender === "male";

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -4 }}
      className="group relative bg-parchment-light rounded-xl p-6 border-[1.5px] border-gold-dark shadow-[0_8px_18px_rgba(60,30,10,.12)] hover:shadow-[0_14px_26px_rgba(60,30,10,.22)] transition-all duration-300"
    >
      {/* Top Action */}
      {onAction && (
        <button
          onClick={onAction}
          className="absolute top-4 right-4 text-muted-foreground hover:text-accent p-2 rounded-xl hover:bg-muted transition-all"
        >
          <Repeat className="w-4 h-4" />
        </button>
      )}

      <div className="flex flex-col items-center text-center">
        {/* Profile Avatar Frame */}
        <div className="relative mb-6">
          <div className="absolute -inset-2 bg-accent/5 blur-xl rounded-full opacity-0 group-hover:opacity-100 transition-opacity" />
          <Avatar className="h-24 w-24 border-4 border-parchment-light shadow-lg ring-1 ring-border">
            <AvatarImage src={imageUrl} alt={name} className="object-cover" />
            <AvatarFallback
              className={`font-display text-2xl ${isMale ? "bg-maroon text-gold-light" : "bg-gold text-maroon-deep"}`}
            >
              {initials}
            </AvatarFallback>
          </Avatar>
          <div
            className={`absolute -bottom-1 -right-1 h-6 w-6 rounded-full border-2 border-parchment-light shadow-md flex items-center justify-center text-[10px] text-white font-bold ${isMale ? "bg-primary" : "bg-accent"}`}
          >
            {isMale ? "♂" : "♀"}
          </div>
        </div>

        {/* Member Details */}
        <h3 className="font-display text-lg text-maroon mb-1 transition-colors">
          {name}
        </h3>

        <div className="flex flex-col items-center gap-1.5">
          {birthYear && (
            <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
              {birthYear} {deathYear ? `— ${deathYear}` : ""}
            </span>
          )}
          {(relation || profession) && (
            <Badge
              variant="outline"
              className="max-w-full whitespace-normal px-2 py-0.5 text-center text-[11px] font-semibold leading-snug tracking-normal border-primary/15 text-primary/70"
            >
              {relation || profession}
            </Badge>
          )}
        </div>
      </div>
    </motion.div>
  );
}
