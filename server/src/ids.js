/* ==================================================
   IDS
   Readable ids for the links of the store.
================================================== */

// "Galaxy S26 Ultra" -> "galaxy-s26-ultra", or "galaxy-s26-ultra-2" if it is used
export function createId(name, fallback, usedIds) {

    const baseId = name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "") || fallback;

    let id = baseId;
    let number = 2;

    while (usedIds.includes(id)) {
        id = `${baseId}-${number}`;
        number++;
    }

    return id;
}
