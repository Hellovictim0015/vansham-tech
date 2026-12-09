"use client";

import React, { useEffect, useState } from "react";
import { useT } from "@/providers/I18nProvider";
import {
  ReactFlow,
  Controls,
  Background,
  MiniMap,
  ReactFlowProvider,
  NodeTypes,
  EdgeTypes,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { useFamilyTreeV2Store } from "@/hooks/useFamilyTreeV2Store";
import { useTrees, useTreeMembers } from "@/hooks/api/useFamilyTree";
import FamilyNodeV2 from "@/components/family-tree-v2/FamilyNodeV2";
import BeamEdge from "@/components/family-tree-v2/BeamEdge";
import { TreeView } from "@/components/family-tree-v2/TreeView";
import { AddNewMemberModal } from "@/components/family-tree-v2/AddNewMemberModal";
import { MemberDetailsModal } from "@/components/family-tree-v2/MemberDetailsModal";
import { CreateTreeDialog } from "@/components/family-tree-v2/CreateTreeDialog";
import {
  RefreshCw,
  TreeDeciduous,
  Network,
  Plus,
  Loader2,
} from "lucide-react";
import { cn } from "@/lib/utils";

const nodeTypes: NodeTypes = { familyNodeV2: FamilyNodeV2 };
const edgeTypes: EdgeTypes = { beam: BeamEdge };

const EmptyState = ({
  icon,
  title,
  text,
  cta,
  onClick,
}: {
  icon: React.ReactNode;
  title: string;
  text: React.ReactNode;
  cta: string;
  onClick: () => void;
}) => (
  <div className="flex min-h-[calc(100vh-56px)] w-full items-center justify-center p-4 md:p-8">
    <div className="vs-panel vs-rise w-full max-w-md space-y-5 p-8 text-center">
      <div className="pointer-events-none absolute inset-2 border-2 border-double border-gold-dark" />
      <div className="relative mx-auto flex size-20 items-center justify-center rounded-full border-4 border-double border-gold bg-maroon text-gold-light">
        {icon}
      </div>
      <h1 className="relative font-display text-3xl text-maroon">{title}</h1>
      <p className="relative text-[#3A2214]">{text}</p>
      <button onClick={onClick} className="vs-btn relative">
        <Plus className="size-5" />
        {cta}
      </button>
    </div>
  </div>
);

const FamilyTreeContent = () => {
  const t = useT();
  const { nodes, edges, onNodesChange, onEdgesChange, onConnect, selectedMemberId, selectMember, setTreeData, addFor, openAdd, closeAdd } =
    useFamilyTreeV2Store();

  const { data: treesData, isLoading: treesLoading } = useTrees();
  const {
    data: treeData,
    isLoading: membersLoading,
    refetch: refetchMembers,
  } = useTreeMembers(!!treesData?.data && treesData.data.length > 0);

  const [showDialog, setShowDialog] = useState(false);
  const [dialogMode, setDialogMode] = useState<"create" | "root">("create");
  const [view, setView] = useState<"chart" | "tree">("chart");
  const [showAdd, setShowAdd] = useState(false);

  const hasTrees = !!treesData?.data && treesData.data.length > 0;
  const hasMembers = !!treeData?.members && treeData.members.length > 0;

  useEffect(() => {
    if (treeData?.members) setTreeData(treeData.members, treeData.spouses || []);
  }, [treeData, setTreeData]);

  const isLoading = treesLoading || membersLoading;

  if (!treesLoading && !hasTrees) {
    return (
      <>
        <EmptyState
          icon={<TreeDeciduous className="size-10" />}
          title="अपना वंश-वृक्ष आरंभ कीजिए"
          text="अपना पहला वंश-वृक्ष बनाइए और परिवार की विरासत को सहेजना शुरू कीजिए। बस एक पल लगेगा।"
          cta="वंश-वृक्ष बनाइए"
          onClick={() => {
            setDialogMode("create");
            setShowDialog(true);
          }}
        />
        <CreateTreeDialog isOpen={showDialog} onClose={() => setShowDialog(false)} hasTree={false} />
      </>
    );
  }

  if (!membersLoading && hasTrees && !hasMembers) {
    return (
      <>
        <EmptyState
          icon={<Plus className="size-10" />}
          title="पहले पूर्वज को जोड़िए"
          text={
            <>
              आपका वृक्ष <b>&quot;{treesData?.data[0]?.tree_name}&quot;</b> तैयार है। वंश आगे बढ़ाने के लिए मूल पूर्वज को जोड़िए।
            </>
          }
          cta="मूल सदस्य जोड़िए"
          onClick={() => {
            setDialogMode("root");
            setShowDialog(true);
          }}
        />
        <CreateTreeDialog isOpen={showDialog} onClose={() => setShowDialog(false)} hasTree={true} />
      </>
    );
  }

  const segBtn = (on: boolean) =>
    cn(
      "flex min-h-[42px] items-center gap-2 rounded-full px-4 text-[15px] font-bold transition-colors",
      on ? "bg-maroon text-[#FBEFD0]" : "text-maroon-deep hover:bg-maroon/10",
    );

  return (
    <div className="flex h-[calc(100vh-56px)] w-full flex-col overflow-hidden md:flex-row">
      <div
        className={cn(
          "relative h-full min-h-[400px] w-full transition-all duration-500",
          "w-full",
        )}
      >
        {/* header bar */}
        <div className="pointer-events-none absolute left-3 right-3 top-3 z-10 flex flex-col items-start justify-between gap-2 sm:flex-row sm:items-center md:left-6 md:right-6 md:top-5">
          <div className="pointer-events-auto flex gap-3">
            <div className="flex items-center gap-3 rounded-md border-2 border-gold bg-maroon-deep p-3 text-parchment-light shadow-xl">
              <div className="flex size-9 items-center justify-center rounded-full border border-gold bg-maroon">
                <TreeDeciduous className="size-5 text-gold-light" />
              </div>
              <div>
                <h1 className="font-display text-lg leading-none text-gold-light">{t("nav.tree")}</h1>
                <p className="mt-1 text-[11px] text-[#E9D3A0]">{treesData?.data[0]?.tree_name}</p>
              </div>
            </div>
            <button
              onClick={() => refetchMembers()}
              aria-label="ताज़ा कीजिए"
              className="flex size-12 items-center justify-center rounded-md border-2 border-gold-dark bg-parchment-light/90 text-maroon shadow-lg backdrop-blur-md transition hover:bg-parchment-light"
            >
              {isLoading ? <Loader2 className="size-5 animate-spin" /> : <RefreshCw className="size-5" />}
            </button>
          </div>

          <div className="pointer-events-auto flex flex-wrap items-center gap-3">
            {/* chart ⇄ tree switch */}
            <div
              role="group"
              aria-label="दृश्य बदलिए"
              className="flex items-center rounded-full border-2 border-gold-dark bg-parchment-light/95 p-1 shadow-lg backdrop-blur-md"
            >
              <button className={segBtn(view === "chart")} aria-pressed={view === "chart"} onClick={() => setView("chart")}>
                <Network className="size-[18px]" /> {t("tree.chart")}
              </button>
              <button className={segBtn(view === "tree")} aria-pressed={view === "tree"} onClick={() => setView("tree")}>
                <TreeDeciduous className="size-[18px]" /> {t("tree.tree")}
              </button>
            </div>
            <div className="flex items-center gap-4 rounded-md border-2 border-gold-dark bg-parchment-light/90 px-4 py-1.5 shadow-lg backdrop-blur-md">
              <div className="flex flex-col items-end">
                <span className="text-[10px] font-bold tracking-widest text-[#8A5A1A]">सदस्य</span>
                <span className="text-sm font-bold text-ink">{treeData?.members?.length || 0}</span>
              </div>
              <div className="h-6 w-px bg-gold-dark/40" />
              <div className="flex flex-col items-end">
                <span className="text-[10px] font-bold tracking-widest text-[#8A5A1A]">{t("tree.relations")}</span>
                <span className="text-sm font-bold text-ink">
                  {treeData?.spouses?.length ? Math.floor(treeData.spouses.length / 2) : 0}
                </span>
              </div>
            </div>
          </div>
        </div>

        {view === "chart" ? (
          <div className="vs-flow h-full w-full" style={{ ["--beam" as string]: "#FF8A1F" }}>
            <ReactFlow
              nodes={nodes}
              edges={edges}
              onNodesChange={onNodesChange}
              onEdgesChange={onEdgesChange}
              onConnect={onConnect}
              nodeTypes={nodeTypes}
              edgeTypes={edgeTypes}
              onPaneClick={() => selectMember(null)}
              fitView
              nodesDraggable={false}
              nodesConnectable={false}
              minZoom={0.05}
              maxZoom={2}
              proOptions={{ hideAttribution: true }}
              className="!bg-transparent"
            >
              <Background color="#B8862B" gap={28} size={1.2} />
              <Controls
                position="bottom-left"
                className="!ml-4 !mb-4 !overflow-hidden !rounded-md !border-2 !border-gold-dark !bg-parchment-light !shadow-xl"
              />
              <MiniMap
                position="bottom-right"
                className="!mb-4 !mr-4 !hidden !h-24 !w-36 !rounded-md !border-2 !border-gold-dark !bg-parchment-light !shadow-2xl sm:!block md:!h-32 md:!w-48"
                maskColor="rgba(244, 231, 198, 0.7)"
                nodeColor={(node) => ((node.data as any).role === "ROOT" ? "#D4A843" : "#7A1220")}
              />
            </ReactFlow>
          </div>
        ) : (
          <div className="h-full w-full overflow-y-auto px-3 pb-10 pt-24 md:px-6">
            <TreeView
              members={treeData?.members || []}
              selectedId={selectedMemberId}
              onSelect={(id) => selectMember(id)}
              onAdd={() => setShowAdd(true)}
            />
          </div>
        )}
      </div>

      {selectedMemberId && !addFor && (
        <MemberDetailsModal
          memberId={selectedMemberId}
          members={treeData?.members || []}
          spouses={treeData?.spouses || []}
          onClose={() => selectMember(null)}
          onSelect={(id) => selectMember(id)}
          onAdd={(id, relation) => openAdd(id, relation)}
        />
      )}

      {(showAdd || addFor) && (
        <AddNewMemberModal
          members={treeData?.members || []}
          spouses={treeData?.spouses || []}
          defaultMemberId={addFor?.memberId ?? selectedMemberId}
          defaultRelation={addFor?.relation ?? "child"}
          onClose={() => {
            setShowAdd(false);
            closeAdd();
          }}
        />
      )}
    </div>
  );
};

export default function FamilyTreePage() {
  return (
    <ReactFlowProvider>
      <FamilyTreeContent />
    </ReactFlowProvider>
  );
}
