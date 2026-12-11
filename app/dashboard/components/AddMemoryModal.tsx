"use client";

import React from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  X,
  Image as ImageIcon,
  Upload,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { FarmaanModal } from "@/components/vansham/FarmaanModal";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useUploadMemory } from "@/hooks/api/useGallery";
import { toast } from "sonner";
import { GalleryAudience } from "@/components/vansham/GalleryAudience";
import type { GalleryVisibility } from "@/types/gallery";

interface AddMemoryModalProps {
  onClose: () => void;
}

export default function AddMemoryModal({ onClose }: AddMemoryModalProps) {
  const uploadMemory = useUploadMemory();
  const [title, setTitle] = React.useState("");
  const [description, setDescription] = React.useState("");
  const [purpose, setPurpose] = React.useState("Weddings");
  const [visibility, setVisibility] = React.useState<GalleryVisibility>("family");
  const [memberIds, setMemberIds] = React.useState<number[]>([]);
  const [photo, setPhoto] = React.useState<File | null>(null);
  const [preview, setPreview] = React.useState<string | null>(null);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast.error("File size must be less than 5MB");
        return;
      }
      setPhoto(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!photo) {
      toast.error("Please select a photo");
      return;
    }

    if (visibility === "selected" && memberIds.length === 0) {
      toast.error("कम से कम एक सदस्य चुनिए");
      return;
    }
    try {
      await uploadMemory.mutateAsync({
        title,
        description,
        purpose,
        photo,
        visibility,
        member_ids: visibility === "selected" ? memberIds : [],
      });
      toast.success("Memory successfully added to the gallery!");
      onClose();
    } catch (error) {
      toast.error((error as any)?.response?.data?.message || "Failed to upload memory. Please try again.");
      console.error("Upload error:", error);
    }
  };

  return (
    <FarmaanModal onClose={onClose} maxWidth={760} bodyClassName="!p-0">
        <div className="flex flex-col md:flex-row h-full">
          {/* Left Side: Image Preview / Upload Zone */}
          <div className="md:w-5/12 bg-parchment-deep/60 border-r border-gold-dark/35 p-8 flex flex-col items-center justify-center relative overflow-hidden">
            <div
              className="absolute top-0 left-0 w-full h-full opacity-[0.03] pointer-events-none"
              style={{
                backgroundImage:
                  "radial-gradient(#7a1220 1.5px, transparent 1.5px)",
                backgroundSize: "24px 24px",
              }}
            />

            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              accept="image/*"
              className="hidden"
            />

            <AnimatePresence mode="wait">
              {preview ? (
                <motion.div
                  key="preview"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="w-full h-full flex flex-col items-center justify-center gap-4"
                >
                  <div className="w-full aspect-square rounded-lg overflow-hidden shadow-inner border-2 border-parchment-light ring-8 ring-orange-100/50">
                    <img
                      src={preview}
                      alt="Preview"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => fileInputRef.current?.click()}
                    className="text-maroon hover:bg-parchment-deep/60 text-xs font-bold uppercase tracking-widest"
                  >
                    Change Photo
                  </Button>
                </motion.div>
              ) : (
                <motion.div
                  key="upload"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full aspect-square rounded-xl border-2 border-dashed border-gold-dark/35 bg-parchment-light flex flex-col items-center justify-center gap-4 cursor-pointer hover:bg-parchment-deep/60 transition-all group"
                >
                  <div className="p-4 rounded-lg bg-parchment-deep/60 text-maroon group-hover:scale-110 transition-transform">
                    <Upload className="w-8 h-8" />
                  </div>
                  <div className="text-center px-4">
                    <p className="text-sm font-bold text-ink">
                      Choose Memory
                    </p>
                    <p className="text-[10px] text-[#6B4A2E] mt-1 uppercase tracking-tighter">
                      JPEG, PNG, WEBP up to 5MB
                    </p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Right Side: Form Details */}
          <div className="md:w-7/12 p-10 py-12">
            <div className="mb-8">
              <h2 className="text-3xl font-display font-bold text-[#7a1220]">
                New Memory
              </h2>
              <p className="text-[#6B4A2E] text-sm mt-1">
                Preserve a moment for your family tree.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <Label className="text-[10px] font-bold uppercase tracking-[0.1em] text-[#8A6E4A]">
                  Memory Title
                </Label>
                <Input
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Grandfather's Wedding Day"
                  className="rounded-xl border-gold-dark/35 bg-parchment-deep/60 focus:ring-orange-500 h-10 italic"
                />
              </div>

              <div className="space-y-2">
                <Label className="text-[10px] font-bold uppercase tracking-[0.1em] text-[#8A6E4A]">
                  Category / Purpose
                </Label>
                <Select value={purpose} onValueChange={setPurpose}>
                  <SelectTrigger className="rounded-xl border-gold-dark/35 bg-parchment-deep/60 h-10">
                    <SelectValue placeholder="Select purpose" />
                  </SelectTrigger>
                  <SelectContent className="rounded-xl border-gold-dark/35 z-[110]">
                    <SelectItem value="Weddings">Weddings</SelectItem>
                    <SelectItem value="Elders">Elders</SelectItem>
                    <SelectItem value="Ancestral Home">
                      Ancestral Home
                    </SelectItem>
                    <SelectItem value="Travels">Travels</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label className="text-[10px] font-bold uppercase tracking-[0.1em] text-[#8A6E4A]">
                  Story / Description
                </Label>
                <textarea
                  required
                  value={description}
                  onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
                    setDescription(e.target.value)
                  }
                  placeholder="Describe the story behind this photo..."
                  className="w-full rounded-xl border border-gold-dark/35 bg-parchment-deep/60 focus:ring-2 focus:ring-orange-500 min-h-[100px] p-3 text-sm leading-relaxed resize-none outline-none transition-all placeholder:text-[#8A6E4A]"
                />
              </div>

              <GalleryAudience
                visibility={visibility}
                setVisibility={setVisibility}
                memberIds={memberIds}
                setMemberIds={setMemberIds}
              />

              <div className="pt-4">
                <Button
                  type="submit"
                  disabled={uploadMemory.isPending}
                  className="w-full rounded-lg h-12 bg-gradient-to-r from-slate-900 to-slate-800 hover:from-black hover:to-slate-900 text-white font-bold shadow-xl shadow-slate-200 transition-all flex items-center justify-center gap-2"
                >
                  {uploadMemory.isPending ? (
                    <>
                      <div className="w-4 h-4 border-2 border-parchment-light/30 border-t-white rounded-full animate-spin" />
                      Preserving Story...
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="w-4 h-4" />
                      Save to Gallery
                    </>
                  )}
                </Button>
              </div>
            </form>
          </div>
        </div>
    </FarmaanModal>
  );
}
