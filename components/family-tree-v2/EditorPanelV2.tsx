"use client";

import React, { useState } from "react";
import { useFamilyTreeV2Store } from "@/hooks/useFamilyTreeV2Store";
import { useAddChild, useAddSpouse, useUpdateMarriage } from "@/hooks/api/useFamilyTree";
import { SpouseRelation, TreeMember } from "@/types/familyTreeV2";
import { marriageOrdinal, marriagesOf } from "@/lib/marriages";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { User, X, Baby, Heart, Crown, Loader2, FileEdit } from "lucide-react";
import { MemberProfileDialog } from "@/components/family-tree-v2/MemberProfileDialog";
import { Card, CardTitle, CardDescription } from "@/components/ui/card";

interface EditorPanelV2Props {
  members: TreeMember[];
  spouses: SpouseRelation[];
}

export function EditorPanelV2({ members, spouses }: EditorPanelV2Props) {
  const { selectedMemberId, selectMember } = useFamilyTreeV2Store();

  const member = selectedMemberId
    ? members.find((m) => m.id === selectedMemberId)
    : null;

  if (!member) {
    return (
      <Card className="h-full border-0 shadow-none bg-transparent flex flex-col items-center justify-center p-8 text-center bg-parchment">
        <div className="w-16 h-16 bg-parchment-light rounded-full flex items-center justify-center shadow-lg mb-4">
          <User className="text-[#8A6E4A] w-8 h-8" />
        </div>
        <CardTitle className="text-[#6B4A2E]">No Member Selected</CardTitle>
        <CardDescription>
          Click any person on the tree to view details or add relatives.
        </CardDescription>
      </Card>
    );
  }

  return (
    <EditorForm key={member.id} member={member} members={members} spouses={spouses} selectMember={selectMember} />
  );
}

function EditorForm({
  member,
  members,
  spouses,
  selectMember,
}: {
  member: TreeMember;
  members: TreeMember[];
  spouses: SpouseRelation[];
  selectMember: (id: number | null) => void;
}) {
  const addChildMutation = useAddChild();
  const addSpouseMutation = useAddSpouse();
  const updateMarriage = useUpdateMarriage();
  const marriages = marriagesOf(member.id, members, spouses);
  const [childOther, setChildOther] = useState<number | "">("");
  const effectiveOther: number | "" = childOther !== "" ? childOther : marriages.length === 1 ? marriages[0].spouse.id : "";
  const needsPick = marriages.length >= 2 && effectiveOther === "";

  const [childName, setChildName] = useState("");
  const [childGender, setChildGender] = useState<"male" | "female">("male");
  const [spouseName, setSpouseName] = useState("");
  const [spouseGender, setSpouseGender] = useState<"male" | "female">(
    member.gender.toLowerCase() === "male" ? "female" : "male",
  );

  const isMale = member.gender.toLowerCase() === "male";
  const [showProfile, setShowProfile] = useState(false);

  const handleAddChild = async () => {
    if (!childName.trim() || needsPick) return;
    await addChildMutation.mutateAsync({
      parent_id: member.id,
      other_parent_id: effectiveOther === "" ? null : effectiveOther,
      full_name: childName.trim(),
      gender: childGender,
    });
    setChildName("");
  };

  const handleAddSpouse = async () => {
    if (!spouseName.trim()) return;
    await addSpouseMutation.mutateAsync({
      member_id: member.id,
      full_name: spouseName.trim(),
      gender: spouseGender,
    });
    setSpouseName("");
  };

  return (
    <div className="h-screen md:h-full flex flex-col bg-parchment-light border-l shadow-2xl overflow-hidden animate-in slide-in-from-right duration-300">
      {/* Header */}
      <div className="p-6 bg-maroon-deep text-white flex justify-between items-center">
        <div>
          <h2 className="text-xl font-bold uppercase tracking-tighter">
            Member Details
          </h2>
          <p className="text-xs text-[#8A6E4A] mt-0.5">{member.full_name}</p>
        </div>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => selectMember(null)}
          className="text-[#8A6E4A] hover:text-white"
        >
          <X className="h-5 w-5" />
        </Button>
      </div>

      <div className="flex-1 overflow-y-auto p-6 space-y-8 scrollbar-hide">
        {/* Member Info */}
        <section className="space-y-4">
          <div className="flex items-center gap-2 text-maroon">
            <User className="h-4 w-4" />
            <h3 className="text-xs font-bold uppercase tracking-widest">
              Information
            </h3>
          </div>
          <div className="bg-parchment rounded-lg p-4 space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-[11px] font-bold text-[#6B4A2E] uppercase">
                Full Name
              </span>
              <span className="text-sm font-bold text-ink">
                {member.full_name}
              </span>
            </div>
            <Separator />
            <div className="flex justify-between items-center">
              <span className="text-[11px] font-bold text-[#6B4A2E] uppercase">
                Gender
              </span>
              <span
                className={`text-sm font-bold px-2 py-0.5 rounded-full ${
                  isMale
                    ? "bg-sky-100 text-sky-700"
                    : "bg-rose-100 text-rose-700"
                }`}
              >
                {member.gender}
              </span>
            </div>
            <Separator />
            <div className="flex justify-between items-center">
              <span className="text-[11px] font-bold text-[#6B4A2E] uppercase">
                Role
              </span>
              <span className="text-sm font-bold text-ink flex items-center gap-1">
                {member.role === "ROOT" && (
                  <Crown className="h-3 w-3 text-maroon" />
                )}
                {member.role}
              </span>
            </div>
            <Separator />
            <div className="flex justify-between items-center">
              <span className="text-[11px] font-bold text-[#6B4A2E] uppercase">
                Level
              </span>
              <span className="text-sm font-bold text-ink">
                {member.level}
              </span>
            </div>
          </div>
        </section>

        {/* Edit Full Profile Button */}
        <Button
          variant="outline"
          onClick={() => setShowProfile(true)}
          className="w-full justify-center gap-2 h-12 text-sm font-bold border-gold-dark/35 text-maroon hover:bg-parchment-deep/60 rounded-xl"
        >
          <FileEdit className="h-4 w-4" />
          Edit Full Profile
        </Button>

        <Separator />

        {/* Marriages — one person can have more than one */}
        {marriages.length > 0 && (
          <>
            <section className="space-y-3">
              <div className="flex items-center gap-2 text-rose-600">
                <Heart className="h-4 w-4" />
                <h3 className="text-xs font-bold uppercase tracking-widest">
                  विवाह ({marriages.length})
                </h3>
              </div>
              <ul className="space-y-2">
                {marriages.map((mr) => {
                  const kids = members.filter(
                    (c) =>
                      c.role !== "SPOUSE" &&
                      ((c.parent_id === member.id && c.other_parent_id === mr.spouse.id) ||
                        (c.parent_id === mr.spouse.id && c.other_parent_id === member.id)),
                  ).length;
                  const former = mr.status === "former";
                  return (
                    <li
                      key={mr.spouse.id}
                      className="flex items-center justify-between gap-2 rounded-lg border border-gold-dark/35 bg-parchment p-3"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-ink">{mr.spouse.full_name}</p>
                        <p className="text-[11px] font-semibold text-[#6B4A2E]">
                          {marriageOrdinal(mr.order)} · {former ? "पूर्व" : "वर्तमान"}
                          {kids > 0 ? ` · ${kids} संतान` : ""}
                        </p>
                      </div>
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={updateMarriage.isPending}
                        onClick={() =>
                          updateMarriage.mutate({
                            member_id: member.id,
                            spouse_id: mr.spouse.id,
                            status: former ? "current" : "former",
                          })
                        }
                        className="shrink-0 border-gold-dark/40 text-xs text-maroon"
                      >
                        {former ? "वर्तमान करें" : "पूर्व करें"}
                      </Button>
                    </li>
                  );
                })}
              </ul>
            </section>
            <Separator />
          </>
        )}

        {/* Add Child Section — available to all members */}
        <section className="space-y-4">
          <div className="flex items-center gap-2 text-sky-600">
            <Baby className="h-4 w-4" />
            <h3 className="text-xs font-bold uppercase tracking-widest">
              Add Child
            </h3>
          </div>
          <div className="space-y-3">
            {marriages.length > 0 && (
              <div className="space-y-2">
                <Label className="text-[11px] font-bold text-[#6B4A2E] uppercase">
                  दूसरे अभिभावक
                </Label>
                <select
                  value={effectiveOther}
                  onChange={(e) => setChildOther(e.target.value === "" ? "" : Number(e.target.value))}
                  className="w-full rounded-md border border-gold-dark/35 bg-white px-3 py-2 text-sm"
                >
                  {marriages.length >= 2 ? <option value="">— चुनिए —</option> : <option value="">अज्ञात / एकल</option>}
                  {marriages.map((mr) => (
                    <option key={mr.spouse.id} value={mr.spouse.id}>
                      {mr.spouse.full_name} ({marriageOrdinal(mr.order)})
                    </option>
                  ))}
                </select>
              </div>
            )}
            <div className="space-y-2">
              <Label className="text-[11px] font-bold text-[#6B4A2E] uppercase">
                Child&apos;s Full Name
              </Label>
              <Input
                value={childName}
                onChange={(e) => setChildName(e.target.value)}
                placeholder="Enter child's name"
                className="border-gold-dark/35"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-[11px] font-bold text-[#6B4A2E] uppercase">
                Gender
              </Label>
              <RadioGroup
                value={childGender}
                onValueChange={(v) => setChildGender(v as "male" | "female")}
                className="flex gap-4"
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="male" id="child-male" />
                  <Label htmlFor="child-male" className="text-xs">
                    Male
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="female" id="child-female" />
                  <Label htmlFor="child-female" className="text-xs">
                    Female
                  </Label>
                </div>
              </RadioGroup>
            </div>
            <Button
              onClick={handleAddChild}
              disabled={!childName.trim() || needsPick || addChildMutation.isPending}
              className="w-full bg-sky-600 hover:bg-sky-700 font-bold h-11"
            >
              {addChildMutation.isPending ? (
                <Loader2 className="h-4 w-4 animate-spin mr-2" />
              ) : (
                <Baby className="h-4 w-4 mr-2" />
              )}
              Add Child
            </Button>
          </div>
        </section>

        {member.role !== "SPOUSE" && <Separator />}

        {/* Add Spouse Section — hidden for SPOUSE members */}
        {member.role !== "SPOUSE" && (
          <section className="space-y-4">
            <div className="flex items-center gap-2 text-rose-600">
              <Heart className="h-4 w-4" />
              <h3 className="text-xs font-bold uppercase tracking-widest">
                {marriages.length > 0 ? `Add Another Spouse (${marriageOrdinal(marriages.length + 1)})` : "Add Spouse"}
              </h3>
            </div>
            <div className="space-y-3">
              <div className="space-y-2">
                <Label className="text-[11px] font-bold text-[#6B4A2E] uppercase">
                  Spouse&apos;s Full Name
                </Label>
                <Input
                  value={spouseName}
                  onChange={(e) => setSpouseName(e.target.value)}
                  placeholder="Enter spouse's name"
                  className="border-gold-dark/35"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-[11px] font-bold text-[#6B4A2E] uppercase">
                  Gender
                </Label>
                <RadioGroup
                  value={spouseGender}
                  onValueChange={(v) => setSpouseGender(v as "male" | "female")}
                  className="flex gap-4"
                >
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="male" id="spouse-male" />
                    <Label htmlFor="spouse-male" className="text-xs">
                      Male
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="female" id="spouse-female" />
                    <Label htmlFor="spouse-female" className="text-xs">
                      Female
                    </Label>
                  </div>
                </RadioGroup>
              </div>
              <Button
                onClick={handleAddSpouse}
                disabled={!spouseName.trim() || addSpouseMutation.isPending}
                className="w-full bg-rose-600 hover:bg-rose-700 font-bold h-11"
              >
                {addSpouseMutation.isPending ? (
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                ) : (
                  <Heart className="h-4 w-4 mr-2" />
                )}
                Add Spouse
              </Button>
            </div>
          </section>
        )}
      </div>

      <div className="p-6 bg-parchment border-t">
        <Button
          className="w-full bg-maroon-deep hover:bg-black font-bold h-12 shadow-inner"
          onClick={() => selectMember(null)}
        >
          Close Panel
        </Button>
      </div>

      {/* Member Profile Dialog */}
      <MemberProfileDialog
        isOpen={showProfile}
        onClose={() => setShowProfile(false)}
        member={member}
      />
    </div>
  );
}
