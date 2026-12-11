"use client";

import { motion } from "motion/react";
import {
  Camera,
  Plus,
  Search,
  Filter,
  ChevronRight,
  Archive,
  Globe2,
  Users,
  Trash2,
  Settings2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Card } from "@/components/ui/card";
import React from "react";
import AddMemoryModal from "../components/AddMemoryModal";
import { useGallery, useUpdateGalleryAccess, useDeleteGalleryPhoto } from "@/hooks/api/useGallery";
import { AuthImage } from "@/components/vansham/AuthImage";
import { GalleryAudience } from "@/components/vansham/GalleryAudience";
import { FarmaanModal } from "@/components/vansham/FarmaanModal";
import type { GalleryItem, GalleryVisibility } from "@/types/gallery";

export default function GalleryPage() {
  const [showAddMemory, setShowAddMemory] = React.useState(false);
  const [selectedCategory, setSelectedCategory] = React.useState("सभी अभिलेख");
  const { data: items, isLoading } = useGallery();
  
  // label shown → purpose value stored by the API
  const categoryValue: Record<string, string> = {
    "विवाह": "Weddings",
    "बुज़ुर्ग": "Elders",
    "पैतृक घर": "Ancestral Home",
    "यात्राएँ": "Travels",
  };
  const categories = ["सभी अभिलेख", ...Object.keys(categoryValue)];

  type Scope = "all" | "mine" | "family" | "selected" | "universal";
  const [scope, setScope] = React.useState<Scope>("all");
  const [accessItem, setAccessItem] = React.useState<GalleryItem | null>(null);
  const delPhoto = useDeleteGalleryPhoto();
  const SCOPES: { id: Scope; label: string }[] = [
    { id: "all", label: "सभी" },
    { id: "mine", label: "मेरी" },
    { id: "family", label: "परिवार की" },
    { id: "selected", label: "मेरे लिए चुनी गई" },
    { id: "universal", label: "यूनिवर्सल" },
  ];
  const VIS_BADGE: Record<GalleryVisibility, { text: string; icon: React.ReactNode }> = {
    family: { text: "परिवार", icon: <Users className="h-3 w-3" /> },
    selected: { text: "चुने हुए", icon: <Users className="h-3 w-3" /> },
    universal: { text: "यूनिवर्सल", icon: <Globe2 className="h-3 w-3" /> },
  };

  const filteredItems = React.useMemo(() => {
    if (!items) return [];
    return (items as GalleryItem[]).filter(
      (item) =>
        (selectedCategory === "सभी अभिलेख" || item.purpose === categoryValue[selectedCategory]) &&
        (scope === "all" ||
          (scope === "mine" ? item.relation === "mine" : scope === "universal" ? item.visibility === "universal" : item.relation === scope)),
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items, selectedCategory, scope]);

  return (
    <div className="max-w-7xl mx-auto space-y-8 md:space-y-12 pb-20 p-4 md:p-6">
      {/* Premium Header */}
      <div className="flex flex-col gap-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-2">
            <Badge
              variant="outline"
              className="bg-accent/5 text-accent border-accent/20 uppercase tracking-[0.2em] text-[10px] font-bold px-3 py-1"
            >
              चित्र अभिलेख
            </Badge>
            <h1 className="text-2xl md:text-4xl font-display text-maroon">
              पारिवारिक चित्र दीर्घा
            </h1>
            <p className="text-muted-foreground text-sm font-medium">
              अपने वंश की जीवंत झलकियाँ सहेजिए।
            </p>
          </div>

          <div className="flex items-center gap-2 md:gap-3 w-full md:w-auto">
            <Button
              variant="outline"
              className="rounded-lg h-10 md:h-12 px-4 md:px-6 border-border hover:bg-muted text-primary font-bold shadow-sm text-sm md:text-base"
            >
              एक साथ सहेजिए
            </Button>
            <Button
              onClick={() => setShowAddMemory(true)}
              className="rounded-lg h-10 md:h-12 px-4 md:px-6 bg-primary text-primary-foreground font-bold shadow-xl shadow-primary/20 hover:scale-105 transition-transform flex-1 md:flex-none text-sm md:text-base"
            >
              <Camera className="w-5 h-5 mr-2" />
              नई याद
            </Button>
          </div>
        </div>

        <Separator className="opacity-50" />

        {/* who-can-see scope */}
        <div className="flex flex-wrap gap-2">
          {SCOPES.map((x) => (
            <button
              key={x.id}
              onClick={() => setScope(x.id)}
              className={`rounded-full border-2 px-4 py-1.5 text-sm font-bold transition ${
                scope === x.id ? "border-maroon bg-maroon text-gold-light" : "border-gold-dark/50 bg-parchment text-maroon hover:bg-parchment-deep/60"
              }`}
            >
              {x.label}
            </button>
          ))}
        </div>

        {/* Categories / Albums */}
        <div className="flex items-center gap-4 overflow-x-auto pb-2 scrollbar-hide">
          {categories.map((category, i) => (
            <Button
              key={category}
              variant={selectedCategory === category ? "default" : "outline"}
              onClick={() => setSelectedCategory(category)}
              className={`rounded-full px-6 font-bold text-[10px] uppercase tracking-widest ${selectedCategory === category ? "bg-primary" : "bg-parchment-light border-border text-muted-foreground hover:text-primary hover:border-accent"}`}
            >
              {category}
            </Button>
          ))}
        </div>
      </div>

      {/* Gallery Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-6">
        {isLoading ? (
          [1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="aspect-[4/5] rounded-[2rem] bg-muted/20 animate-pulse border border-border"
            />
          ))
        ) : filteredItems?.length ? (
          filteredItems.map((item: any, i: number) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.05 }}
              whileHover={{ y: -5 }}
              className="group relative aspect-[4/5] bg-muted/20 rounded-[2rem] border border-border overflow-hidden cursor-pointer shadow-sm hover:shadow-2xl hover:shadow-primary/5 transition-all duration-500"
            >
              {item.needs_auth_image ? (
                <AuthImage
                  id={item.id}
                  alt={item.title}
                  className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                />
              ) : item.photo ? (
                <img
                  src={item.photo}
                  alt={item.title}
                  className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                />
              ) : (
                <div className="absolute inset-0 bg-gradient-to-br from-parchment-deep to-parchment flex items-center justify-center">
                  <Archive className="h-10 w-10 text-gold-light" />
                </div>
              )}

              {/* Overlay Content */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent p-6 flex flex-col justify-end transform transition-transform duration-300">
                <p className="text-[10px] text-white/70 font-bold uppercase tracking-[0.2em] mb-1 flex items-center gap-1.5">
                  {item.purpose || "अभिलेख"}
                  <span className="inline-flex items-center gap-1 rounded-full bg-white/20 px-2 py-0.5 normal-case tracking-normal">
                    {VIS_BADGE[item.visibility as GalleryVisibility]?.icon}
                    {VIS_BADGE[item.visibility as GalleryVisibility]?.text}
                  </span>
                </p>
                <h4 className="text-lg font-display text-white tracking-tight line-clamp-1">
                  {item.title}
                </h4>
                <p className="text-white/60 text-xs mt-2 line-clamp-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                  {item.description}
                </p>
                {item.moderation === "pending" && (
                  <p className="mt-1 rounded bg-amber-500/90 px-2 py-0.5 text-[11px] font-bold text-white w-fit">एडमिन की समीक्षा के इंतज़ार में — अभी सबको नहीं दिख रही</p>
                )}
                {item.moderation === "removed" && (
                  <p className="mt-1 rounded bg-red-600/90 px-2 py-0.5 text-[11px] font-bold text-white w-fit">एडमिन ने हटाई{item.moderation_note ? `: ${item.moderation_note}` : ""}</p>
                )}
                <p className="text-white/50 text-[11px] mt-1">
                  {item.relation === "mine" ? "आपने जोड़ा" : `${item.uploader_name} ने जोड़ा`}
                </p>
              </div>

              {item.relation === "mine" && (
                <div className="absolute top-4 right-4 flex gap-2 opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-opacity">
                  {item.visibility !== "universal" && (
                    <Button
                      size="icon"
                      variant="secondary"
                      title="कौन देख सकता है"
                      onClick={() => setAccessItem(item)}
                      className="h-8 w-8 rounded-full bg-parchment-light/90 backdrop-blur-sm shadow-xl"
                    >
                      <Settings2 className="h-4 w-4" />
                    </Button>
                  )}
                  <Button
                    size="icon"
                    variant="secondary"
                    title="हटाइए"
                    disabled={delPhoto.isPending}
                    onClick={() => window.confirm("यह फ़ोटो हमेशा के लिए हटानी है?") && delPhoto.mutate(item.id)}
                    className="h-8 w-8 rounded-full bg-parchment-light/90 text-red-700 backdrop-blur-sm shadow-xl"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              )}
            </motion.div>
          ))
        ) : (
          <div className="col-span-full py-20 text-center space-y-4">
            <div className="w-20 h-20 bg-parchment-deep/60 rounded-full flex items-center justify-center mx-auto text-gold-light">
              <Archive className="w-10 h-10" />
            </div>
            <div className="space-y-2">
              <h3 className="text-lg font-display text-ink">
                चित्र दीर्घा खाली है
              </h3>
              <p className="text-[#6B4A2E] text-sm">
                No memories have been archived yet. Start your family's visual
                legacy!
              </p>
            </div>
          </div>
        )}
      </div>

      {accessItem && <GalleryAccessModal item={accessItem} onClose={() => setAccessItem(null)} />}

      {showAddMemory && (
        <AddMemoryModal onClose={() => setShowAddMemory(false)} />
      )}

      {/* Legacy Footer */}
      <div className="flex flex-col items-center justify-center py-20">
        <div className="h-px w-24 bg-border mb-8" />
        <p className="text-[10px] uppercase font-bold tracking-[0.4em] text-primary/30">
          Curated Generations • Vansham Archive
        </p>
      </div>
    </div>
  );
}

function GalleryAccessModal({ item, onClose }: { item: GalleryItem; onClose: () => void }) {
  const upd = useUpdateGalleryAccess();
  const [visibility, setVisibility] = React.useState<GalleryVisibility>(item.visibility);
  const [memberIds, setMemberIds] = React.useState<number[]>(item.access_user_ids ?? []);
  const ok = visibility !== "selected" || memberIds.length > 0;
  return (
    <FarmaanModal onClose={onClose} maxWidth={480} label="कौन देख सकता है">
      <h2 className="font-display text-2xl text-maroon">कौन देख सकता है</h2>
      <p className="mb-4 break-words text-sm text-[#5A3D26]">“{item.title}”</p>
      <div className="space-y-4">
        <GalleryAudience
          visibility={visibility}
          setVisibility={setVisibility}
          memberIds={memberIds}
          setMemberIds={setMemberIds}
          lockUniversal
        />
        <button
          disabled={!ok || upd.isPending}
          onClick={async () => {
            try {
              await upd.mutateAsync({ id: item.id, visibility, member_ids: visibility === "selected" ? memberIds : [] });
              onClose();
            } catch {}
          }}
          className="vs-btn w-full"
        >
          सहेजिए
        </button>
      </div>
    </FarmaanModal>
  );
}
