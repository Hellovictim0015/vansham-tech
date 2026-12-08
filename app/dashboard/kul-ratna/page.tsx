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
} from "lucide-react";
import { useKulRatnas, useAddKulRatna } from "@/hooks/api/useKulRatna";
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

export default function KulRatnaPage() {
  const { data: kulRatnas, isLoading } = useKulRatnas();
  const [showAdd, setShowAdd] = useState(false);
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

          <Button
            onClick={() => setShowAdd(true)}
            className="bg-parchment-light/20 hover:bg-parchment-light/30 backdrop-blur-sm border border-parchment-light/30 text-white font-bold h-12 md:h-14 px-5 md:px-8 rounded-lg shadow-lg text-sm md:text-base transition-all hover:scale-[1.02] w-full md:w-auto"
          >
            <Plus className="w-5 h-5 mr-2" />
            कुल रत्न जोड़िए
          </Button>
        </div>
      </div>

      {/* Content */}
      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-8 h-8 text-maroon animate-spin" />
        </div>
      ) : !kulRatnas || kulRatnas.length === 0 ? (
        <EmptyState onAdd={() => setShowAdd(true)} />
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {kulRatnas.map((kr, index) => (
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

      {/* Add Dialog */}
      <AddKulRatnaDialog isOpen={showAdd} onClose={() => setShowAdd(false)} />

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
}: {
  isOpen: boolean;
  onClose: () => void;
}) {
  const { data: treeData } = useTreeMembers();
  const addKulRatna = useAddKulRatna();

  const [memberId, setMemberId] = useState<string>("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");

  const handleSubmit = async () => {
    if (!memberId || !title.trim() || !description.trim()) return;
    await addKulRatna.mutateAsync({
      member_id: Number(memberId),
      title: title.trim(),
      description: description.trim(),
    });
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
            कुल रत्न जोड़िए
          </DialogTitle>
          <DialogDescription>
            परिवार के किसी सदस्य को उनकी उत्कृष्ट उपलब्धि या योगदान के लिए सम्मानित कीजिए।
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
              addKulRatna.isPending
            }
            className="bg-gradient-to-r from-maroon to-maroon-deep hover:from-maroon-deep hover:to-maroon rounded-xl font-bold"
          >
            {addKulRatna.isPending && (
              <Loader2 className="h-4 w-4 animate-spin mr-2" />
            )}
            कुल रत्न जोड़िए
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
