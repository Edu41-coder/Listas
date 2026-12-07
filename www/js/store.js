// Persistencia de datos en localStorage.
const KEY = 'listas.v1';

const uid = () =>
  (crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2));

function load() {
  try {
    const data = JSON.parse(localStorage.getItem(KEY));
    if (data && Array.isArray(data.lists)) return data;
  } catch { /* datos corruptos: empezar de cero */ }
  return { version: 1, lists: [] };
}

let state = load();
const save = () => localStorage.setItem(KEY, JSON.stringify(state));

export const getLists = () => state.lists;
export const getList = (id) => state.lists.find((l) => l.id === id);

export function addList(title) {
  const list = { id: uid(), title, createdAt: Date.now(), items: [] };
  state.lists.unshift(list);
  save();
  return list;
}

export function renameList(id, title) {
  const list = getList(id);
  if (list) { list.title = title; save(); }
}

export function deleteList(id) {
  state.lists = state.lists.filter((l) => l.id !== id);
  save();
}

export function addItem(listId, text) {
  const list = getList(listId);
  if (list) { list.items.push({ id: uid(), text, done: false }); save(); }
}

export function updateItem(listId, itemId, changes) {
  const item = getList(listId)?.items.find((i) => i.id === itemId);
  if (item) { Object.assign(item, changes); save(); }
}

export function deleteItem(listId, itemId) {
  const list = getList(listId);
  if (list) { list.items = list.items.filter((i) => i.id !== itemId); save(); }
}
