import { Node, Edge } from "@xyflow/react";
import { TreeMember, SpouseRelation } from "@/types/familyTreeV2";

/**
 * V2 Family Tree Layout Engine
 * Converts API members[] + spouses[] into ReactFlow nodes and edges.
 */

const NODE_WIDTH = 220;
const NODE_HEIGHT = 120;
const SIBLING_GAP = 60;
const SPOUSE_GAP = 20;
const GENERATION_GAP = 200;
const UNIT_GAP = 70; // gap between columns when a person has several spouses

export interface V2NodeData extends Record<string, unknown> {
  memberId: number;
  full_name: string;
  gender: string;
  level: number;
  role: string;
  parent_id: number | null;
  spouseIds: number[];
  childrenIds: number[];
  /** Set on a spouse whose partner has several marriages: 1st, 2nd, 3rd… */
  marriageOrder?: number;
  marriageStatus?: "current" | "former";
  /** Total marriages of the main partner (>1 means a multi-marriage family). */
  partnerMarriages?: number;
}

export type V2LayoutNode = Node<V2NodeData, string>;
export type V2LayoutEdge = Edge;

interface InternalNode {
  id: number;
  width: number;
  x: number;
  y: number;
  spouses: number[];
  children: number[];
  generation: number;
  member: TreeMember;
}

export const calculateV2Layout = (
  members: TreeMember[],
  spouses: SpouseRelation[],
): { nodes: V2LayoutNode[]; edges: V2LayoutEdge[] } => {
  if (!members || members.length === 0) {
    return { nodes: [], edges: [] };
  }

  // Build internal nodes map
  const nodeMap: Record<number, InternalNode> = {};
  members.forEach((m) => {
    nodeMap[m.id] = {
      id: m.id,
      width: NODE_WIDTH,
      x: 0,
      y: 0,
      spouses: [],
      children: [],
      generation: m.level,
      member: m,
    };
  });

  // Build a de-duplicated spouse map (each pair only once)
  const spousePairs = new Set<string>();
  spouses.forEach((s) => {
    const key = [
      Math.min(s.member_id, s.spouse_id),
      Math.max(s.member_id, s.spouse_id),
    ].join("-");
    if (!spousePairs.has(key) && nodeMap[s.member_id] && nodeMap[s.spouse_id]) {
      spousePairs.add(key);
      nodeMap[s.member_id].spouses.push(s.spouse_id);
      nodeMap[s.spouse_id].spouses.push(s.member_id);
    }
  });

  // order/status of each marriage, from the point of view of member_id → spouse_id
  const pairInfo: Record<string, { order: number; status: "current" | "former"; rowId: number }> = {};
  spouses.forEach((s) => {
    pairInfo[`${s.member_id}>${s.spouse_id}`] = {
      order: s.marriage_order ?? 1,
      status: s.status === "former" ? "former" : "current",
      rowId: s.id,
    };
  });
  const orderOf = (a: number, b: number) => pairInfo[`${a}>${b}`];
  const sortedSpouses = (id: number) =>
    [...nodeMap[id].spouses].sort((x, y) => {
      const ox = orderOf(id, x), oy = orderOf(id, y);
      return (ox?.order ?? 1) - (oy?.order ?? 1) || (ox?.rowId ?? x) - (oy?.rowId ?? y);
    });

  // Build parent→children links
  members.forEach((m) => {
    if (m.parent_id !== null && nodeMap[m.parent_id] && m.role !== "SPOUSE") {
      nodeMap[m.parent_id].children.push(m.id);
    }
  });

  // Identify root nodes: members that have no parent (or parent is missing)
  const potentialRoots = members.filter(
    (m) => m.parent_id === null || !nodeMap[m.parent_id],
  );

  const roots: number[] = [];
  const handledRoots = new Set<number>();

  // First pass: prefer non-SPOUSE members as primary roots
  potentialRoots.forEach((m) => {
    if (m.role !== "SPOUSE" && !handledRoots.has(m.id)) {
      roots.push(m.id);
      handledRoots.add(m.id);
      // Mark spouses as handled so we don't plot them as independent roots
      if (nodeMap[m.id]) {
        nodeMap[m.id].spouses.forEach((sId) => handledRoots.add(sId));
      }
    }
  });

  // Second pass: pick up any remaining nodes (e.g., marked SPOUSE but with no non-SPOUSE partner yet)
  potentialRoots.forEach((m) => {
    if (!handledRoots.has(m.id)) {
      roots.push(m.id);
      handledRoots.add(m.id);
      if (nodeMap[m.id]) {
        nodeMap[m.id].spouses.forEach((sId) => handledRoots.add(sId));
      }
    }
  });

  roots.sort((a, b) => a - b);

  // A "cluster" = one person + the spouses first reached through them.
  interface Cluster {
    units: number[]; // display order, left → right (multi only)
    groups: Record<number, number[]>; // children per column owner (multi only)
    multi: boolean;
    children: number[];
    spousesIn: number[]; // spouses placed in this cluster
  }
  const clusters: Record<number, Cluster> = {};
  const childOwner: Record<number, number> = {}; // child → node the beam should start from

  // Width calculation (recursive, tracks visited to avoid cycles)
  const colW: Record<number, number> = {};
  const groupW: Record<number, number> = {};
  const visitedWidth = new Set<number>();
  const calculateWidth = (id: number): number => {
    if (visitedWidth.has(id)) return 0;
    visitedWidth.add(id);

    const node = nodeMap[id];
    if (!node) return 0;

    const sp = sortedSpouses(id).filter((sId) => !visitedWidth.has(sId));
    sp.forEach((sId) => visitedWidth.add(sId));

    const uniqueChildren = new Set<number>();
    [id, ...sp].forEach((pId) => {
      if (nodeMap[pId]) nodeMap[pId].children.forEach((cId) => uniqueChildren.add(cId));
    });
    const children = Array.from(uniqueChildren);
    const multi = sp.length >= 2;

    const cluster: Cluster = { units: [id], groups: {}, multi, children, spousesIn: sp };
    clusters[id] = cluster;

    if (!multi) {
      const coupleWidth = NODE_WIDTH + sp.length * (SPOUSE_GAP + NODE_WIDTH);
      let childrenWidth = 0;
      children.forEach((cId, idx) => {
        childrenWidth += calculateWidth(cId);
        if (idx < children.length - 1) childrenWidth += SIBLING_GAP;
      });
      node.width = Math.max(coupleWidth, childrenWidth);
      return node.width;
    }

    // Several spouses: person in the middle, wives alternate left / right,
    // each column carries the children of that marriage underneath.
    const left: number[] = [];
    const right: number[] = [];
    sp.forEach((sId, i) => (i % 2 === 0 ? left : right).push(sId));
    cluster.units = [...left.reverse(), id, ...right];
    cluster.units.forEach((u) => (cluster.groups[u] = []));
    children.forEach((cId) => {
      const m = nodeMap[cId].member;
      const owner =
        [m.parent_id, m.other_parent_id ?? null].find(
          (x) => x != null && x !== id && sp.includes(x),
        ) ?? id;
      cluster.groups[owner].push(cId);
      childOwner[cId] = owner;
    });

    let total = 0;
    cluster.units.forEach((u, i) => {
      const g = cluster.groups[u];
      let gw = 0;
      g.forEach((cId, idx) => {
        gw += calculateWidth(cId);
        if (idx < g.length - 1) gw += SIBLING_GAP;
      });
      colW[u] = Math.max(NODE_WIDTH, gw);
      groupW[u] = gw;
      total += colW[u] + (i > 0 ? UNIT_GAP : 0);
    });
    node.width = total;
    return total;
  };

  visitedWidth.clear();
  roots.forEach((rId) => calculateWidth(rId));

  // Position assignment
  const visitedPos = new Set<number>();
  const assignPositions = (id: number, startX: number, startY: number) => {
    if (visitedPos.has(id)) return;
    visitedPos.add(id);

    const node = nodeMap[id];
    if (!node) return;

    const cluster = clusters[id];
    if (cluster?.multi) {
      let colX = startX;
      cluster.units.forEach((u) => {
        visitedPos.add(u);
        const un = nodeMap[u];
        un.x = colX + (colW[u] - NODE_WIDTH) / 2;
        un.y = startY;
        let cx = colX + (colW[u] - groupW[u]) / 2;
        cluster.groups[u].forEach((cId) => {
          const cWidth = nodeMap[cId]?.width || NODE_WIDTH;
          assignPositions(cId, cx, startY + GENERATION_GAP);
          cx += cWidth + SIBLING_GAP;
        });
        colX += colW[u] + UNIT_GAP;
      });
      return;
    }

    const blockWidth = node.width;

    // Figure out couple width for this node
    const spousesNotVisited = sortedSpouses(id).filter(
      (sId) => !visitedPos.has(sId),
    );
    const coupleWidth =
      NODE_WIDTH + spousesNotVisited.length * (NODE_WIDTH + SPOUSE_GAP);

    const nodeX = startX + (blockWidth - coupleWidth) / 2;
    node.x = nodeX;
    node.y = startY;

    let currentSpouseX = nodeX + NODE_WIDTH + SPOUSE_GAP;
    spousesNotVisited.forEach((sId) => {
      visitedPos.add(sId);
      if (nodeMap[sId]) {
        nodeMap[sId].x = currentSpouseX;
        nodeMap[sId].y = startY;
        currentSpouseX += NODE_WIDTH + SPOUSE_GAP;
      }
    });

    // Gather all unique children
    const uniqueChildren = new Set<number>();
    [id, ...node.spouses].forEach((pId) => {
      if (nodeMap[pId]) {
        nodeMap[pId].children.forEach((cId) => uniqueChildren.add(cId));
      }
    });
    const children = Array.from(uniqueChildren);

    if (children.length > 0) {
      const totalChildrenWidth =
        children.reduce(
          (acc, cId) => acc + (nodeMap[cId]?.width || NODE_WIDTH),
          0,
        ) +
        (children.length - 1) * SIBLING_GAP;

      const parentCenter = nodeX + coupleWidth / 2;
      let currentChildStartX = parentCenter - totalChildrenWidth / 2;

      children.forEach((cId) => {
        const cWidth = nodeMap[cId]?.width || NODE_WIDTH;
        assignPositions(cId, currentChildStartX, startY + GENERATION_GAP);
        currentChildStartX += cWidth + SIBLING_GAP;
      });
    }
  };

  let rootX = 0;
  roots.forEach((rId) => {
    assignPositions(rId, rootX, 0);
    rootX += (nodeMap[rId]?.width || 0) + 200;
  });

  // For spouses of a multi-marriage person: which marriage they are (1st, 2nd…) and its status
  const marriageMeta: Record<number, Partial<V2NodeData>> = {};
  Object.entries(clusters).forEach(([mainId, c]) => {
    if (!c.multi) return;
    c.spousesIn.forEach((sId) => {
      const info = orderOf(Number(mainId), sId);
      marriageMeta[sId] = {
        marriageOrder: info?.order ?? 1,
        marriageStatus: info?.status ?? "current",
        partnerMarriages: c.spousesIn.length,
      };
    });
    marriageMeta[Number(mainId)] = { partnerMarriages: c.spousesIn.length };
  });

  // Build ReactFlow nodes
  const nodes: V2LayoutNode[] = Object.values(nodeMap).map((node) => ({
    id: String(node.id),
    type: "familyNodeV2",
    position: { x: node.x, y: node.y },
    data: {
      memberId: node.id,
      full_name: node.member.full_name,
      gender: node.member.gender,
      level: node.member.level,
      role: node.member.role,
      parent_id: node.member.parent_id,
      spouseIds: node.spouses,
      childrenIds: node.children,
      ...marriageMeta[node.id],
    },
  }));

  // Build ReactFlow edges
  const edges: V2LayoutEdge[] = [];

  // Parent → Child edges
  members.forEach((m) => {
    if (m.parent_id !== null && m.role !== "SPOUSE" && nodeMap[m.parent_id]) {
      const src = childOwner[m.id] ?? m.parent_id;
      edges.push({
        id: `parent-${src}-child-${m.id}`,
        source: String(src),
        target: String(m.id),
        type: "beam",
      });
    }
  });

  // Spouse edges (de-duplicated). Multi-marriage clusters get neighbour-to-neighbour edges
  // so no line crosses another spouse.
  const addedSpouseEdges = new Set<string>();
  const spouseEdgeStyle = (status?: string) => ({
    stroke: status === "former" ? "#8A7A6A" : "#7A1220",
    strokeWidth: 2.5,
    strokeDasharray: status === "former" ? "2 6" : "6 5",
  });
  Object.entries(clusters).forEach(([mainId, c]) => {
    if (!c.multi) return;
    const main = Number(mainId);
    c.spousesIn.forEach((sId) => addedSpouseEdges.add([Math.min(main, sId), Math.max(main, sId)].join("-")));
    const at = c.units.indexOf(main);
    c.units.forEach((u, i) => {
      if (u === main) return;
      const inner = i < at ? c.units[i + 1] : c.units[i - 1];
      const info = orderOf(main, u);
      edges.push({
        id: `spouse-${inner}-${u}`,
        source: String(inner),
        target: String(u),
        type: "straight",
        style: spouseEdgeStyle(info?.status),
        label: `विवाह ${info?.order ?? i + 1}${info?.status === "former" ? " · पूर्व" : ""}`,
        labelStyle: { fontSize: 11, fontWeight: 700, fill: "#5E0E18" },
        labelBgStyle: { fill: "#FBF1D4" },
      });
    });
  });
  spouses.forEach((s) => {
    const key = [
      Math.min(s.member_id, s.spouse_id),
      Math.max(s.member_id, s.spouse_id),
    ].join("-");
    if (
      !addedSpouseEdges.has(key) &&
      nodeMap[s.member_id] &&
      nodeMap[s.spouse_id]
    ) {
      addedSpouseEdges.add(key);
      edges.push({
        id: `spouse-${key}`,
        source: String(s.member_id),
        target: String(s.spouse_id),
        type: "straight",
        style: spouseEdgeStyle(pairInfo[`${s.member_id}>${s.spouse_id}`]?.status),
        animated: false,
        label: pairInfo[`${s.member_id}>${s.spouse_id}`]?.status === "former" ? "पूर्व" : "💑",
      });
    }
  });

  // Spouse lines run side-to-side (left/right handles) instead of bottom-to-top
  edges.forEach((e) => {
    if (!e.id.startsWith("spouse-")) return;
    const a = nodeMap[Number(e.source)], b = nodeMap[Number(e.target)];
    if (!a || !b) return;
    const aLeft = a.x <= b.x;
    e.sourceHandle = aLeft ? "sr" : "sl";
    e.targetHandle = aLeft ? "tl" : "tr";
  });

  return { nodes, edges };
};
