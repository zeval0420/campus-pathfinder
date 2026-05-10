// ═══════════════════════════════════════════════════════════════════════════
//  pathfinding.js — Graph Algorithms & Dijkstra's Implementation
// ═══════════════════════════════════════════════════════════════════════════
//  Contains the core mathematical pathfinding algorithms:
//
//  4. IMPLEMENTATION OF DIJKSTRA'S ALGORITHM:
//     Dijkstra's algorithm is used to find the shortest path between a starting node 
//     and a target node in our weighted graph. 
//     - The algorithm begins at the source node and explores outward, using a 
//       PriorityQueue (min-heap) to always evaluate the "closest" known node next.
//     - It maintains a 'distances' dictionary tracking the lowest cost to reach each node,
//       and a 'previous' dictionary to reconstruct the final path backwards.
//     - Edge weights (in steps) are accumulated. Once the target node is popped 
//       from the PriorityQueue, we are guaranteed to have found the absolute shortest path.
//
//  Also includes:
//    • PriorityQueue  — min-heap helper to optimize node extraction
//    • buildAdjacencyList — converts the edge list to a fast adjacency map lookup
//    • yenKShortestPaths — runs Dijkstra repeatedly (excluding edges) to find alternative routes
//
//  Depends on: data.js
// ═══════════════════════════════════════════════════════════════════════════

/**
 * Builds a bi-directional adjacency list from the global graph data.
 * Each key is a node ID; each value is an array of { node, weight } neighbours.
 * @returns {Object<string, Array<{node:string, weight:number}>>}
 */
function buildAdjacencyList() {
  const adj = {};

  // Initialise an empty neighbour list for every known node
  BUILDINGS.forEach(b      => adj[b.id] = []);
  INTERSECTIONS.forEach(i  => adj[i.id] = []);

  // Populate from the EDGES array (undirected graph)
  EDGES.forEach(edge => {
    if (!adj[edge.from]) adj[edge.from] = [];
    if (!adj[edge.to])   adj[edge.to]   = [];

    adj[edge.from].push({ node: edge.to,   weight: edge.weight });
    adj[edge.to].push({   node: edge.from, weight: edge.weight });
  });

  return adj;
}

// ═══════════════════════════════════════════════════════════════════════════
//  PriorityQueue — Simple array-based min-priority queue
//  Elements are dequeued in order of ascending priority.
// ═══════════════════════════════════════════════════════════════════════════
class PriorityQueue {
  constructor() {
    this.elements = [];
  }

  /** Adds an element with the given priority and re-sorts. */
  enqueue(element, priority) {
    this.elements.push({ element, priority });
    this.elements.sort((a, b) => a.priority - b.priority);
  }

  /** Removes and returns the element with the lowest priority. */
  dequeue() {
    return this.elements.shift();
  }

  /** Returns true if the queue has no elements. */
  isEmpty() {
    return this.elements.length === 0;
  }
}

// ═══════════════════════════════════════════════════════════════════════════
//  dijkstra — Standard Dijkstra's shortest-path algorithm
//  Supports optional sets of removed edges / nodes for use by Yen's algorithm.
//
//  @param {Object}  adj          — Adjacency list.
//  @param {string}  source       — Start node ID.
//  @param {string}  target       — End node ID.
//  @param {Set}     removedEdges — Edge IDs to ignore (format "from-to").
//  @param {Set}     removedNodes — Node IDs to ignore.
//  @returns {Object|null}        — { path: string[], weight: number } or null.
// ═══════════════════════════════════════════════════════════════════════════
function dijkstra(adj, source, target, removedEdges = new Set(), removedNodes = new Set()) {
  if (removedNodes.has(source) || removedNodes.has(target)) return null;

  const distances = {};
  const previous  = {};
  const pq        = new PriorityQueue();

  // Initialise distances to infinity
  for (let node in adj) {
    distances[node] = Infinity;
    previous[node]  = null;
  }

  distances[source] = 0;
  pq.enqueue(source, 0);

  while (!pq.isEmpty()) {
    const { element: currentNode, priority: currentDist } = pq.dequeue();

    if (currentNode === target) break;                   // Found the target
    if (currentDist > distances[currentNode]) continue;  // Stale entry
    if (!adj[currentNode]) continue;

    for (let neighbor of adj[currentNode]) {
      const nextNode = neighbor.node;

      if (removedNodes.has(nextNode)) continue;

      // Check both directions for removed edges
      const edgeId1 = `${currentNode}-${nextNode}`;
      const edgeId2 = `${nextNode}-${currentNode}`;
      if (removedEdges.has(edgeId1) || removedEdges.has(edgeId2)) continue;

      const candidate = distances[currentNode] + neighbor.weight;

      if (candidate < distances[nextNode]) {
        distances[nextNode] = candidate;
        previous[nextNode]  = currentNode;
        pq.enqueue(nextNode, candidate);
      }
    }
  }

  if (distances[target] === Infinity) return null;

  // Reconstruct the path from target back to source
  const path = [];
  let current = target;
  while (current !== null) {
    path.unshift(current);
    current = previous[current];
  }

  return { path, weight: distances[target] };
}

// ═══════════════════════════════════════════════════════════════════════════
//  yenKShortestPaths — Yen's algorithm for the K shortest loopless paths
//
//  @param {Object} adj    — Adjacency list.
//  @param {string} source — Start node ID.
//  @param {string} target — End node ID.
//  @param {number} K      — Number of paths to find (default 3).
//  @returns {Array<{path:string[], weight:number}>}
// ═══════════════════════════════════════════════════════════════════════════
function yenKShortestPaths(adj, source, target, K = 3) {
  const A = [];                      // Holds the k shortest paths found so far
  const B = new PriorityQueue();     // Candidate paths

  // 1. Find the first shortest path using standard Dijkstra
  const firstPath = dijkstra(adj, source, target);
  if (!firstPath) return [];
  A.push(firstPath);

  // 2. Iteratively find the next shortest paths
  for (let k = 1; k < K; k++) {
    const previousPath = A[k - 1].path;

    for (let i = 0; i < previousPath.length - 1; i++) {
      const spurNode = previousPath[i];
      const rootPath = previousPath.slice(0, i + 1);

      const removedEdges = new Set();
      const removedNodes = new Set();

      // Remove edges that share the same root path prefix
      for (let p of A) {
        const pPath = p.path;
        if (pPath.length > i) {
          let isSameRoot = true;
          for (let j = 0; j <= i; j++) {
            if (pPath[j] !== rootPath[j]) {
              isSameRoot = false;
              break;
            }
          }
          if (isSameRoot) {
            removedEdges.add(`${pPath[i]}-${pPath[i + 1]}`);
            removedEdges.add(`${pPath[i + 1]}-${pPath[i]}`);
          }
        }
      }

      // Remove root-path nodes (except the spur node) to avoid loops
      for (let j = 0; j < i; j++) {
        removedNodes.add(rootPath[j]);
      }

      const spurPathResult = dijkstra(adj, spurNode, target, removedEdges, removedNodes);

      if (spurPathResult) {
        const spurPath  = spurPathResult.path;
        const totalPath = rootPath.slice(0, -1).concat(spurPath);

        // Calculate total weight by summing edge weights along the path
        let totalWeight = 0;
        for (let j = 0; j < totalPath.length - 1; j++) {
          const u = totalPath[j];
          const v = totalPath[j + 1];
          const edge = adj[u].find(e => e.node === v);
          if (edge) totalWeight += edge.weight;
        }

        // Only add if this path isn't already a candidate
        const pathString = totalPath.join(',');
        let inB = false;
        for (let item of B.elements) {
          if (item.element.path.join(',') === pathString) {
            inB = true;
            break;
          }
        }

        if (!inB) {
          B.enqueue({ path: totalPath, weight: totalWeight }, totalWeight);
        }
      }
    }

    if (B.isEmpty()) break;
    A.push(B.dequeue().element);
  }

  return A;
}
