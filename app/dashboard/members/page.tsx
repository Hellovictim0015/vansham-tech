"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Search,
  Filter,
  SlidersHorizontal,
  Plus,
  Users,
  UserPlus,
} from "lucide-react";
import Link from "next/link";
import MemberCard from "./components/MemberCard";
import { useTrees, useTreeMembers } from "@/hooks/api/useFamilyTree";
import { marriagesOf } from "@/lib/marriages";
import AddMemberForm from "../components/AddMemberForm";
import InviteModal from "../components/InviteModal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";


export default function MembersPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState<"all" | "descendant" | "spouse">("all");
  const [activeGeneration, setActiveGeneration] = useState("all");
  const [showAddMember, setShowAddMember] = useState(false);
  const [showInvite, setShowInvite] = useState(false);

  const { data: treesData, isLoading: treesLoading } = useTrees();
  const hasTree = !!treesData?.data && treesData.data.length > 0;
  const { data: treeData, isLoading: membersLoading } = useTreeMembers(hasTree);
  const loading = treesLoading || (hasTree && membersLoading);

  // Real members of this user's family tree
  const allMembers = React.useMemo(() => {
    const members = treeData?.members ?? [];
    const spouses = treeData?.spouses ?? [];
    const nameOf = (id: number | null | undefined) => members.find((m) => m.id === id)?.full_name;
    return members.map((m) => {
      let relation = "परिवार सदस्य";
      if (m.role === "ROOT") relation = "मूल पुरुष / स्त्री";
      else if (m.role === "SPOUSE") {
        const partner = spouses.find((r) => r.spouse_id === m.id);
        const pn = nameOf(partner?.member_id);
        const order = partner ? marriagesOf(partner.member_id, members, spouses).find((e) => e.spouse.id === m.id)?.order : undefined;
        relation = pn ? `${pn} की ${order && order > 1 ? `${["पहली", "दूसरी", "तीसरी", "चौथी"][order - 1] ?? `${order}वीं`} ` : ""}${m.gender?.toLowerCase() === "male" ? "पति" : "पत्नी"}` : "जीवनसाथी";
      } else {
        const parent = nameOf(m.parent_id);
        const other = nameOf(m.other_parent_id);
        relation = parent ? `${parent}${other ? ` व ${other}` : ""} की संतान` : "परिवार सदस्य";
      }
      const g = (m.gender || "").toLowerCase();
      return {
        id: m.id,
        name: m.full_name,
        relation,
        role: m.role,
        level: m.level,
        gender: (g === "male" || g === "female" ? g : "other") as "male" | "female" | "other",
      };
    });
  }, [treeData]);

  const generations = React.useMemo(
    () => Array.from(new Set(allMembers.map((m) => m.level))).sort((a, b) => a - b),
    [allMembers],
  );

  const filteredMembers = allMembers.filter((member) => {
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      member.name.toLowerCase().includes(q) || member.relation.toLowerCase().includes(q);
    const matchesFilter =
      activeFilter === "all" ||
      (activeFilter === "spouse" ? member.role === "SPOUSE" : member.role !== "SPOUSE");
    const matchesGeneration =
      activeGeneration === "all" || String(member.level) === activeGeneration;
    return matchesSearch && matchesFilter && matchesGeneration;
  });

  return (
    <div className="max-w-7xl mx-auto space-y-8 md:space-y-12 pb-20 p-4 md:p-6">
      {/* Premium Header Architecture */}
      <div className="flex flex-col gap-6 md:gap-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 md:gap-6">
          <div className="space-y-2">
            <Badge
              variant="outline"
              className="bg-accent/5 text-accent border-accent/20 uppercase tracking-[0.2em] text-[10px] font-bold px-3 py-1"
            >
              वंशम अभिलेखागार
            </Badge>
            <h1 className="font-display text-3xl md:text-4xl text-maroon">
              परिवार के सदस्य
            </h1>
            <p className="text-muted-foreground text-sm font-medium">
              पीढ़ियों में {allMembers.length} परिजनों का अभिलेख।
            </p>
          </div>

          <div className="flex items-center gap-2 md:gap-3 w-full md:w-auto">
            <Button
              variant="outline"
              onClick={() => setShowInvite(true)}
              className="rounded-lg h-10 md:h-12 px-4 md:px-6 border-border hover:bg-muted text-primary font-bold shadow-sm text-sm md:text-base"
            >
              वंश को आमंत्रित कीजिए
            </Button>
            <Button
              onClick={() => setShowAddMember(true)}
              className="rounded-lg h-10 md:h-12 px-4 md:px-6 bg-primary text-primary-foreground font-bold shadow-xl shadow-primary/20 hover:scale-105 transition-transform flex-1 md:flex-none text-sm md:text-base"
            >
              <UserPlus className="w-5 h-5 mr-2" />
              सदस्य जोड़िए
            </Button>
          </div>
        </div>

        <Separator className="opacity-50" />

        {/* Search & Filter Controls */}
        <div className="flex flex-col gap-4 md:gap-6 items-start lg:items-center lg:flex-row justify-between">
          <div className="relative w-full lg:w-96 group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground group-focus-within:text-accent transition-colors" />
            <Input
              placeholder="नाम या रिश्ते से खोजिए…"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-12 h-12 md:h-14 bg-parchment-light/50 backdrop-blur-sm rounded-lg border-border focus-visible:ring-accent shadow-sm"
            />
          </div>

          <div className="flex items-center gap-4 w-full lg:w-auto overflow-x-auto pb-1 scrollbar-hide">
            <div className="flex bg-muted/50 p-1.5 rounded-lg border border-border/50 shadow-inner">
              {(["all", "descendant", "spouse"] as const).map((filter) => (
                <Button
                  key={filter}
                  variant={activeFilter === filter ? "secondary" : "ghost"}
                  size="sm"
                  onClick={() => setActiveFilter(filter)}
                  className={`rounded-xl px-6 h-9 font-bold text-[10px] tracking-wide ${
                    activeFilter === filter
                      ? "bg-parchment-light text-primary shadow-md ring-1 ring-border/50"
                      : "text-muted-foreground hover:text-primary"
                  }`}
                >
                  {{ all: "सभी", descendant: "वंशज", spouse: "जीवनसाथी" }[filter]}
                </Button>
              ))}
            </div>
          </div>
        </div>

        {/* Generation Selection */}
        <div className="flex items-center gap-3 overflow-x-auto pb-4 scrollbar-hide">
          {[{ id: "all", label: "सभी अभिलेख" }, ...generations.map((lv) => ({ id: String(lv), label: `पीढ़ी ${lv}` }))].map((gen) => (
            <Button
              key={gen.id}
              variant={activeGeneration === gen.id ? "default" : "outline"}
              size="sm"
              onClick={() => setActiveGeneration(gen.id)}
              className={`rounded-full h-10 px-5 font-bold text-[10px] tracking-wide transition-all ${
                activeGeneration === gen.id
                  ? "bg-primary text-primary-foreground shadow-lg shadow-primary/20 border-none"
                  : "bg-parchment-light/50 border-border text-muted-foreground hover:border-accent hover:text-accent"
              }`}
            >
              {gen.label}
            </Button>
          ))}
        </div>
      </div>

      {/* Members Grid */}
      <AnimatePresence mode="popLayout">
        <motion.div
          layout
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-8"
        >
          {filteredMembers.map((member) => (
            <MemberCard
              key={member.id}
              name={member.name}
              relation={member.relation}
              gender={member.gender}
            />
          ))}
        </motion.div>
      </AnimatePresence>

      {loading && (
        <p className="py-20 text-center font-semibold text-[#6B4A2E]">सदस्य लाए जा रहे हैं…</p>
      )}

      {!loading && allMembers.length === 0 && (
        <div className="flex flex-col items-center justify-center rounded-[3rem] border border-dashed border-border/60 bg-muted/10 py-28 text-center">
          <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-full border bg-parchment-light shadow-xl">
            <Users className="h-8 w-8 text-primary/30" />
          </div>
          <h3 className="mb-2 font-display text-2xl text-maroon">अभी कोई सदस्य नहीं है</h3>
          <p className="mb-5 max-w-xs text-sm font-medium text-muted-foreground">
            वंश वृक्ष में सदस्य जोड़ते ही वे यहाँ दिखने लगेंगे।
          </p>
          <Link href="/dashboard/family-tree" className="vs-btn">वंश वृक्ष खोलिए</Link>
        </div>
      )}

      {/* Empty State (filters matched nothing) */}
      {!loading && allMembers.length > 0 && filteredMembers.length === 0 && (
        <div className="flex flex-col items-center justify-center py-32 text-center bg-muted/10 rounded-[3rem] border border-dashed border-border/60">
          <div className="w-20 h-20 bg-parchment-light rounded-full flex items-center justify-center shadow-xl border mb-6">
            <Users className="w-8 h-8 text-primary/20" />
          </div>
          <h3 className="font-display text-2xl text-maroon mb-2">
            कोई अभिलेख नहीं मिला
          </h3>
          <p className="text-muted-foreground max-w-xs text-sm font-medium">
            अभिलेखों में ऐसा कोई वंशज नहीं मिला। खोज बदलकर देखिए।
          </p>
          <Button
            variant="link"
            onClick={() => {
              setSearchQuery("");
              setActiveFilter("all");
              setActiveGeneration("all");
            }}
            className="mt-4 text-accent font-bold uppercase tracking-widest text-[10px]"
          >
            फ़िल्टर हटाइए
          </Button>
        </div>
      )}

      <AnimatePresence>
        {showAddMember && (
          <AddMemberForm onClose={() => setShowAddMember(false)} />
        )}
        {showInvite && <InviteModal onClose={() => setShowInvite(false)} />}
      </AnimatePresence>
    </div>
  );
}
