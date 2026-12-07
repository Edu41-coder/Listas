// Vistas y eventos. Rutas: "#/" (todas las listas) y "#/lista/<id>".
import * as store from './store.js';

const $ = (sel) => document.querySelector(sel);
const view = $('#view');

// Crea un elemento con clase, texto y atributos. El texto va por textContent (seguro).
function el(tag, { cls, text, ...attrs } = {}, children = []) {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (text != null) node.textContent = text;
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
  node.append(...children);
  return node;
}

// ---------- Diálogos ----------
function askText(title, value = '') {
  const dlg = $('#prompt');
  const input = $('#prompt-input');
  $('#prompt-title').textContent = title;
  input.value = value;
  dlg.returnValue = '';
  dlg.showModal();
  input.focus();
  input.select();
  return new Promise((resolve) => {
    dlg.addEventListener('close', () => {
      const text = input.value.trim();
      resolve(dlg.returnValue === 'ok' && text ? text : null);
    }, { once: true });
  });
}

function confirmDelete(message) {
  const dlg = $('#confirm');
  $('#confirm-text').textContent = message;
  dlg.returnValue = '';
  dlg.showModal();
  return new Promise((resolve) => {
    dlg.addEventListener('close', () => resolve(dlg.returnValue === 'ok'), { once: true });
  });
}

// ---------- Vista: todas las listas ----------
function renderLists() {
  $('#title').textContent = 'Mis listas';
  $('#back').hidden = true;
  $('#rename').hidden = true;
  $('#add-item').hidden = true;
  $('#new-list').hidden = false;

  const lists = store.getLists();
  view.replaceChildren();

  if (!lists.length) {
    view.append(el('p', { cls: 'empty', text: 'Aún no tienes listas. Pulsa + para crear una.' }));
    return;
  }

  const ul = el('ul', { cls: 'cards' });
  for (const list of lists) {
    const done = list.items.filter((i) => i.done).length;
    const open = el('a', { cls: 'card-main', href: `#/lista/${list.id}` }, [
      el('span', { cls: 'card-title', text: list.title }),
      el('span', { cls: 'card-meta', text: list.items.length ? `${done}/${list.items.length} hechas` : 'Vacía' }),
    ]);
    const rename = el('button', { cls: 'icon-btn', text: '✎', 'aria-label': 'Renombrar' });
    rename.onclick = async () => {
      const title = await askText('Renombrar lista', list.title);
      if (title) { store.renameList(list.id, title); renderLists(); }
    };
    const del = el('button', { cls: 'icon-btn danger', text: '🗑', 'aria-label': 'Borrar' });
    del.onclick = async () => {
      if (await confirmDelete(`¿Borrar la lista "${list.title}" y todas sus tareas?`)) {
        store.deleteList(list.id);
        renderLists();
      }
    };
    ul.append(el('li', { cls: 'card' }, [open, rename, del]));
  }
  view.append(ul);
}

// ---------- Vista: una lista ----------
function renderList(id) {
  const list = store.getList(id);
  if (!list) { location.hash = '#/'; return; }

  $('#title').textContent = list.title;
  $('#back').hidden = false;
  $('#rename').hidden = false;
  $('#add-item').hidden = false;
  $('#new-list').hidden = true;
  view.replaceChildren();

  if (!list.items.length) {
    view.append(el('p', { cls: 'empty', text: 'Lista vacía. Añade una tarea abajo.' }));
    return;
  }

  const ul = el('ul', { cls: 'items' });
  for (const item of list.items) {
    const check = el('input', { type: 'checkbox', 'aria-label': 'Hecha' });
    check.checked = item.done;
    check.onchange = () => { store.updateItem(id, item.id, { done: check.checked }); renderList(id); };

    const text = el('span', { cls: 'item-text', text: item.text });
    const edit = el('button', { cls: 'icon-btn', text: '✎', 'aria-label': 'Editar' });
    edit.onclick = async () => {
      const t = await askText('Editar tarea', item.text);
      if (t) { store.updateItem(id, item.id, { text: t }); renderList(id); }
    };
    const del = el('button', { cls: 'icon-btn danger', text: '✕', 'aria-label': 'Borrar' });
    del.onclick = () => { store.deleteItem(id, item.id); renderList(id); };

    const label = el('label', { cls: 'item-main' }, [check, text]);
    ul.append(el('li', { cls: item.done ? 'item done' : 'item' }, [label, edit, del]));
  }
  view.append(ul);
}

// ---------- Enrutado ----------
function currentListId() {
  const m = location.hash.match(/^#\/lista\/(.+)$/);
  return m ? m[1] : null;
}

function route() {
  const id = currentListId();
  id ? renderList(id) : renderLists();
}

// ---------- Eventos globales ----------
$('#new-list').onclick = async () => {
  const title = await askText('Nueva lista');
  if (title) location.hash = `#/lista/${store.addList(title).id}`;
};

$('#back').onclick = () => history.back();

$('#rename').onclick = async () => {
  const id = currentListId();
  const list = store.getList(id);
  const title = await askText('Renombrar lista', list.title);
  if (title) { store.renameList(id, title); renderList(id); }
};

$('#add-item').onsubmit = (e) => {
  e.preventDefault();
  const input = $('#item-text');
  const text = input.value.trim();
  if (!text) return;
  store.addItem(currentListId(), text);
  input.value = '';
  renderList(currentListId());
  input.focus();
};

window.addEventListener('hashchange', route);
route();

// PWA: registrar el service worker (solo en navegador, no dentro de la app Android)
if ('serviceWorker' in navigator && !window.Capacitor) {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
