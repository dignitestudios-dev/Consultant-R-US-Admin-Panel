/**
 * Turns whatever the API sends (a URL, an array, or an object keyed by type)
 * into a flat list of `{ url, label }`, skipping empty values.
 */
export const toDocumentList = (value, labels = {}, label = "Document") => {
  const walk = (node, name) => {
    if (!node) return [];
    if (typeof node === "string") return node.trim() ? [{ url: node.trim(), label: name }] : [];
    if (Array.isArray(node)) return node.flatMap((item) => walk(item, name));
    if (typeof node === "object") {
      if (typeof node.url === "string") return walk(node.url, name);
      return Object.entries(node).flatMap(([key, item]) => walk(item, labels[key] ?? key));
    }
    return [];
  };

  const list = walk(value, label);
  const totals = {};
  list.forEach((doc) => (totals[doc.label] = (totals[doc.label] ?? 0) + 1));
  const seen = {};
  return list.map((doc) => {
    if (totals[doc.label] === 1) return doc;
    seen[doc.label] = (seen[doc.label] ?? 0) + 1;
    return { ...doc, label: `${doc.label} #${seen[doc.label]}` };
  });
};
