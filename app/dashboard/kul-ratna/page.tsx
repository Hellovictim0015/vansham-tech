"use client";

import React, { useState } from "react";
import { motion } from "motion/react";
import {
  Gem,
  Plus,
  Loader2,
  Crown,
  Calendar,
  User,
  X,
  Sparkles,
  Pencil,
  Trash2,
  Check,
  Clock,
  ShieldCheck,
  FileText,
} from "lucide-react";
import {
  useKulRatnas,
  useAddKulRatna,
  useUpdateKulRatna,
  useDeleteKulRatna,
  useReviewKulRatna,
} from "@/hooks/api/useKulRatna";
import type { KulRatna } from "@/services/api/kulRatna.service";
import { useTreeMembers } from "@/hooks/api/useFamilyTree";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import RequestBiopicDialog from "./components/RequestBiopicDialog";
import GenerateDocModal, { useKulDocRequests } from "./components/GenerateDocModal";
import { formatDuration } from "@/lib/plans";

export default function KulRatnaPage() {
  const { data: kulRatnas, isLoading } = useKulRatnas();
  const [showAdd, setShowAdd] = useState(false);
  const [showGen, setShowGen] = useState(false);
  const { data: docReqs } = useKulDocRequests();
  const [editing, setEditing] = useState<KulRatna | null>(null);
  const [tab, setTab] = useState<"all" | "waiting">("all");
  const review = useReviewKulRatna();
  const del = useDeleteKulRatna();
  const isOwner = kulRatnas?.[0]?.is_owner ?? false;
  const needsReview = (k: KulRatna) => k.status === "pending" || !!k.pending_action;
  const waitingCount = (kulRatnas ?? []).filter(needsReview).length;
  const shown = (kulRatnas ?? []).filter((k) => tab === "all" || needsReview(k));
  const [biopicMember, setBiopicMember] = useState<{ id: number; name: string } | null>(null);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-6xl mx-auto space-y-6 md:space-y-8 p-4 md:p-6"
    >
      {/* Hero Header */}
      <div className="bg-gradient-to-br from-maroon-deep to-maroon border-2 border-gold rounded-lg md:rounded-xl p-5 md:p-8 text-white shadow-2xl shadow-black/10 relative overflow-hidden">
        <div className="absolute top-0 right-0 p-8 opacity-10">
          <Sparkles className="w-40 h-40 rotate-12" />
        </div>
        <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div>
            <div className="flex items-center gap-3 mb-3">
              <div className="w-12 h-12 bg-parchment-light/20 backdrop-blur-sm rounded-lg flex items-center justify-center border border-parchment-light/20">
                <Gem className="w-7 h-7 text-white" />
              </div>
              <div>
                <h1 className="text-2xl md:text-3xl font-display font-bold">
                  कुल रत्न
                </h1>
                <p className="text-gold-light text-sm">
                  आपके परिवार के अनमोल रत्न
                </p>
              </div>
            </div>
            <p className="text-gold-light max-w-lg mt-2">
              उन उपलब्धियों, पड़ावों और योगदानों का उत्सव मनाइए जो आपके परिवार को गौरवान्वित करते हैं। वंश-निर्माताओं का सम्मान कीजिए।
            </p>
          </div>

          <div className="flex w-full flex-col gap-3 md:w-auto">
          <Button
            onClick={() => setShowGen(true)}
            className="bg-gold hover:bg-gold-light text-maroon-deep font-bold h-12 md:h-14 px-5 md:px-8 rounded-lg shadow-lg text-sm md:text-base w-full md:w-auto"
          >
            <FileText className="w-5 h-5 mr-2" />
            जनरेट डॉक्यूमेंट
          </Button>
          <Button
            onClick={() => setShowAdd(true)}
            className="bg-parchment-light/20 hover:bg-parchment-light/30 backdrop-blur-sm border border-parchment-light/30 text-white font-bold h-12 md:h-14 px-5 md:px-8 rounded-lg shadow-lg text-sm md:text-base transition-all hover:scale-[1.02] w-full md:w-auto"
          >
            <Plus className="w-5 h-5 mr-2" />
            कुल रत्न जोड़िए
          </Button>
          </div>
        </div>
      </div>

      {/* my document requests */}
      {docReqs && docReqs.length > 0 && (
        <div className="rounded-lg border border-gold-dark/40 bg-parchment-light p-4">
          <h3 className="mb-2 flex items-center gap-2 font-bold text-ink"><FileText className="w-4 h-4 text-maroon" /> मेरे दस्तावेज़ अनुरोध</h3>
          <div className="space-y-2">
            {docReqs.map((r: any) => (
              <div key={r.id} className="flex flex-wrap items-center justify-between gap-2 rounded-md bg-parchment p-3 text-sm">
                <span className="font-bold text-ink">{r.name} <span className="font-normal text-[#6B4A2E]">· {r.plan_title} ({formatDuration(r.duration_minutes)}) · ₹{r.amount}</span></span>
                <span className={`rounded px-2 py-0.5 text-xs font-bold text-white ${r.payment_status !== "paid" ? "bg-gray-500" : r.status === "done" ? "bg-green-700" : r.status === "rejected" ? "bg-red-600" : "bg-amber-600"}`}>
                  {r.payment_status !== "paid" ? "भुगतान अधूरा" : r.status === "done" ? "तैयार" : r.status === "rejected" ? "अस्वीकृत" : "प्रक्रिया में"}
                </span>
                {r.admin_note && <span className="w-full text-xs text-[#6B4A2E]">एडमिन का नोट: {r.admin_note}</span>}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* who am I + approval tabs */}
      {kulRatnas && kulRatnas.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-sm text-[#6B4A2E]">
            <ShieldCheck className="w-4 h-4 text-maroon" />
            {isOwner
              ? "आप इस वृक्ष के एडमिन हैं — सदस्यों के अनुरोध आपकी मंज़ूरी से लागू होते हैं।"
              : "आपके जोड़े, बदले या हटाए गए कुल रत्न एडमिन की मंज़ूरी के बाद ही लागू होते हैं।"}
          </div>
          <div className="flex gap-2">
            <Button size="sm" variant={tab === "all" ? "default" : "outline"} onClick={() => setTab("all")} className="rounded-full">
              सभी ({kulRatnas.length})
            </Button>
            <Button size="sm" variant={tab === "waiting" ? "default" : "outline"} onClick={() => setTab("waiting")} className="rounded-full">
              <Clock className="w-3.5 h-3.5 mr-1" />
              {isOwner ? "मंज़ूरी बाकी" : "मंज़ूरी के इंतज़ार में"} ({waitingCount})
            </Button>
          </div>
        </div>
      )}

      {/* Content */}
      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-8 h-8 text-maroon animate-spin" />
        </div>
      ) : !kulRatnas || kulRatnas.length === 0 ? (
        <EmptyState onAdd={() => setShowAdd(true)} />
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {shown.length === 0 && (
            <p className="col-span-full text-center text-[#6B4A2E] py-10">कोई अनुरोध बाकी नहीं है।</p>
          )}
          {shown.map((kr, index) => (
            <motion.div
              key={kr.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="group bg-parchment-light rounded-lg shadow-md hover:shadow-xl border border-gold-dark/40 overflow-hidden transition-all duration-300 hover:-translate-y-1"
            >
              {/* Card top strip */}
              <div className="h-2 bg-gradient-to-r from-gold to-maroon-deep" />

              <div className="p-6 space-y-4">
                {/* Icon + Title */}
                <div className="flex items-start gap-4">
                  <div className="w-14 h-14 shrink-0 rounded-lg bg-gradient-to-br from-parchment-deep to-parchment flex items-center justify-center shadow-inner group-hover:scale-110 transition-transform">
                    <Crown className="w-7 h-7 text-maroon" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="font-bold text-ink text-lg leading-tight tracking-tight">
                      {kr.title}
                    </h3>
                    <p className="text-sm text-[#6B4A2E] mt-1">
                      {kr.description}
                    </p>
                  </div>
                </div>

                <Separator />

                {/* Member + Date */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-sm">
                    <User className="w-4 h-4 text-maroon" />
                    <span className="font-bold text-ink">
                      {kr.full_name}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 text-xs text-[#8A6E4A]">
                    <Calendar className="w-3 h-3" />
                    {new Date(kr.created_at).toLocaleDateString("hi-IN", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </div>
                </div>

                <StatusStrip kr={kr} />

                {isOwner && needsReview(kr) && (
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      disabled={review.isPending}
                      onClick={() => review.mutate({ id: kr.id, decision: "approve" })}
                      className="flex-1 bg-green-700 hover:bg-green-800 text-white rounded-lg"
                    >
                      <Check className="w-4 h-4 mr-1" /> मंज़ूर करें
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={review.isPending}
                      onClick={() => {
                        const note = window.prompt("अस्वीकार का कारण (वैकल्पिक)") ?? undefined;
                        review.mutate({ id: kr.id, decision: "reject", note });
                      }}
                      className="flex-1 border-red-300 text-red-700 hover:bg-red-50 rounded-lg"
                    >
                      <X className="w-4 h-4 mr-1" /> अस्वीकार
                    </Button>
                  </div>
                )}

                {kr.can_modify && (
                  <div className="flex gap-2">
                    <Button size="sm" variant="outline" onClick={() => setEditing(kr)} className="flex-1 rounded-lg border-gold-dark/35 text-maroon">
                      <Pencil className="w-3.5 h-3.5 mr-1" /> बदलिए
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={del.isPending || kr.pending_action === "delete"}
                      onClick={() => {
                        if (window.confirm(isOwner || kr.status !== "approved" ? "यह कुल रत्न हटाना है?" : "हटाने का अनुरोध एडमिन को भेजें?")) del.mutate(kr.id);
                      }}
                      className="flex-1 rounded-lg border-red-300 text-red-700 hover:bg-red-50"
                    >
                      <Trash2 className="w-3.5 h-3.5 mr-1" /> हटाइए
                    </Button>
                  </div>
                )}

                <Button
                  onClick={() => setBiopicMember({ id: kr.member_id, name: kr.full_name })}
                  variant="outline"
                  className="w-full flex items-center justify-center gap-2 rounded-xl py-5 border-gold-dark/35 text-maroon hover:bg-parchment-deep/60 hover:text-maroon font-bold transition-all text-sm"
                >
                  <Sparkles className="w-4 h-4" />
                  एआई जीवन-कथा बनवाइए
                </Button>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {showGen && <GenerateDocModal onClose={() => setShowGen(false)} />}

      {/* Add Dialog */}
      <AddKulRatnaDialog isOpen={showAdd} onClose={() => setShowAdd(false)} />
      {editing && (
        <AddKulRatnaDialog key={editing.id} isOpen editing={editing} onClose={() => setEditing(null)} />
      )}

      {/* Biopic Dialog */}
      {biopicMember && (
        <RequestBiopicDialog
          isOpen={true}
          onClose={() => setBiopicMember(null)}
          memberId={biopicMember.id}
          memberName={biopicMember.name}
        />
      )}
    </motion.div>
  );
}

function StatusStrip({ kr }: { kr: KulRatna }) {
  const box = "rounded-lg border px-3 py-2 text-xs leading-relaxed";
  if (kr.status === "pending")
    return (
      <div className={`${box} bg-amber-50 border-amber-300 text-amber-900`}>
        <b className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> मंज़ूरी के इंतज़ार में</b>
        {kr.created_by_name && <span>{kr.created_by_name} ने जोड़ा। </span>}
        एडमिन के मंज़ूर करने पर ही यह सबको दिखेगा।
      </div>
    );
  if (kr.status === "rejected")
    return (
      <div className={`${box} bg-red-50 border-red-300 text-red-800`}>
        <b>अस्वीकृत</b>{kr.review_note ? ` — ${kr.review_note}` : ""}. बदलकर दोबारा भेज सकते हैं।
      </div>
    );
  if (kr.pending_action === "update")
    return (
      <div className={`${box} bg-amber-50 border-amber-300 text-amber-900`}>
        <b className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> बदलाव की मंज़ूरी बाकी</b>
        {kr.created_by_name && <span>{kr.created_by_name} का प्रस्ताव: </span>}
        “{kr.pending_title}” — {kr.pending_description}
        {kr.pending_member_name && kr.pending_member_id !== kr.member_id ? ` (सदस्य: ${kr.pending_member_name})` : ""}
      </div>
    );
  if (kr.pending_action === "delete")
    return (
      <div className={`${box} bg-amber-50 border-amber-300 text-amber-900`}>
        <b className="flex items-center gap-1"><Trash2 className="w-3.5 h-3.5" /> हटाने की मंज़ूरी बाकी</b>
        {kr.created_by_name ? `${kr.created_by_name} ने हटाने का अनुरोध किया है।` : "हटाने का अनुरोध आया है।"}
      </div>
    );
  if (kr.review_note)
    return <div className={`${box} bg-red-50 border-red-300 text-red-800`}>पिछला अनुरोध अस्वीकृत: {kr.review_note}</div>;
  return (
    <div className="flex items-center gap-1 text-xs text-green-800 font-semibold">
      <Check className="w-3.5 h-3.5" /> मंज़ूर{kr.created_by_name ? ` · ${kr.created_by_name} द्वारा जोड़ा` : ""}
    </div>
  );
}

function EmptyState({ onAdd }: { onAdd: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center">
      <div className="w-24 h-24 bg-gradient-to-br from-parchment-deep to-parchment rounded-xl flex items-center justify-center shadow-lg mb-6">
        <Gem className="w-12 h-12 text-maroon" />
      </div>
      <h2 className="text-2xl font-bold text-ink tracking-tight mb-2">
        अभी कोई कुल रत्न नहीं
      </h2>
      <p className="text-[#6B4A2E] max-w-sm mb-6">
        अपने परिवार के सितारों का सम्मान कीजिए! पहला कुल रत्न जोड़कर उनके योगदान को अमर कीजिए।
      </p>
      <Button
        onClick={onAdd}
        className="bg-gradient-to-r from-maroon to-maroon-deep hover:from-maroon-deep hover:to-maroon text-white font-bold h-12 px-8 rounded-lg shadow-lg"
      >
        <Plus className="w-5 h-5 mr-2" />
        पहला कुल रत्न जोड़िए
      </Button>
    </div>
  );
}

function AddKulRatnaDialog({
  isOpen,
  onClose,
  editing,
}: {
  isOpen: boolean;
  onClose: () => void;
  editing?: KulRatna;
}) {
  const updateKulRatna = useUpdateKulRatna();
  const { data: treeData } = useTreeMembers();
  const addKulRatna = useAddKulRatna();

  const [memberId, setMemberId] = useState<string>(editing ? String(editing.member_id) : "");
  const [title, setTitle] = useState(editing?.title ?? "");
  const [description, setDescription] = useState(editing?.description ?? "");

  const handleSubmit = async () => {
    if (!memberId || !title.trim() || !description.trim()) return;
    const body = {
      member_id: Number(memberId),
      title: title.trim(),
      description: description.trim(),
    };
    if (editing) await updateKulRatna.mutateAsync({ id: editing.id, ...body });
    else await addKulRatna.mutateAsync(body);
    setMemberId("");
    setTitle("");
    setDescription("");
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[480px] rounded-xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-lg font-bold">
            <Crown className="h-5 w-5 text-maroon" />
            {editing ? "कुल रत्न बदलिए" : "कुल रत्न जोड़िए"}
          </DialogTitle>
          <DialogDescription>
            {editing
              ? "सदस्य के जोड़े गए कुल रत्न में बदलाव कीजिए। एडमिन न हों तो बदलाव मंज़ूरी के बाद लागू होगा।"
              : "परिवार के किसी सदस्य को उनकी उत्कृष्ट उपलब्धि या योगदान के लिए सम्मानित कीजिए। एडमिन न हों तो यह मंज़ूरी के बाद दिखेगा।"}
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-5 py-4">
          {/* Member Picker */}
          <div className="space-y-2">
            <Label className="text-[11px] font-bold text-[#6B4A2E] uppercase">
              परिवार का सदस्य
            </Label>
            <Select value={memberId} onValueChange={setMemberId}>
              <SelectTrigger className="border-gold-dark/35">
                <SelectValue placeholder="परिवार का सदस्य चुनिए" />
              </SelectTrigger>
              <SelectContent>
                {treeData?.members?.map((m) => (
                  <SelectItem key={m.id} value={String(m.id)}>
                    {m.full_name}{" "}
                    <span className="text-[#8A6E4A] ml-1">({m.gender})</span>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Title */}
          <div className="space-y-2">
            <Label className="text-[11px] font-bold text-[#6B4A2E] uppercase">
              उपलब्धि का शीर्षक
            </Label>
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="जैसे: परिवार के पहले डॉक्टर"
              className="border-gold-dark/35"
            />
          </div>

          {/* विवरण */}
          <div className="space-y-2">
            <Label className="text-[11px] font-bold text-[#6B4A2E] uppercase">
              विवरण
            </Label>
            <Input
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="जैसे: एमबीबीएस स्वर्ण पदक विजेता"
              className="border-gold-dark/35"
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose} className="rounded-xl">
            रद्द कीजिए
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={
              !memberId ||
              !title.trim() ||
              !description.trim() ||
              addKulRatna.isPending ||
              updateKulRatna.isPending
            }
            className="bg-gradient-to-r from-maroon to-maroon-deep hover:from-maroon-deep hover:to-maroon rounded-xl font-bold"
          >
            {(addKulRatna.isPending || updateKulRatna.isPending) && (
              <Loader2 className="h-4 w-4 animate-spin mr-2" />
            )}
            {editing ? "सहेजिए" : "कुल रत्न जोड़िए"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
