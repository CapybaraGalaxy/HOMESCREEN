(function () {
    'use strict';

    const DB_NAME = 'HomescreenWorkspace';
    const DB_VERSION = 1;
    const NOTE_COLORS = ['yellow', 'green', 'pink', 'purple', 'blue', 'slate'];
    let dbPromise = null;

    function openDatabase() {
        if (dbPromise) return dbPromise;
        const pending = new Promise((resolve, reject) => {
            if (!window.indexedDB) {
                reject(new Error('IndexedDB no está disponible en este navegador.'));
                return;
            }
            const request = indexedDB.open(DB_NAME, DB_VERSION);
            request.onupgradeneeded = () => {
                const db = request.result;
                if (!db.objectStoreNames.contains('documents')) {
                    db.createObjectStore('documents', { keyPath: 'id' });
                }
                if (!db.objectStoreNames.contains('taskLists')) {
                    db.createObjectStore('taskLists', { keyPath: 'id' });
                }
                if (!db.objectStoreNames.contains('workspace')) {
                    db.createObjectStore('workspace', { keyPath: 'id' });
                }
            };
            request.onsuccess = () => {
                const db = request.result;
                db.onversionchange = () => {
                    db.close();
                    if (dbPromise === pending) dbPromise = null;
                };
                resolve(db);
            };
            request.onerror = () => reject(request.error || new Error('No se pudo abrir el almacenamiento del Workspace.'));
            request.onblocked = () => reject(new Error('El almacenamiento del Workspace está bloqueado por otra pestaña.'));
        });
        dbPromise = pending;
        return pending;
    }

    async function closeDatabase() {
        const pending = dbPromise;
        dbPromise = null;
        if (!pending) return;
        const db = await pending;
        db.close();
    }

    function uid(prefix) {
        const random = Math.random().toString(36).slice(2, 10);
        return `${prefix}_${Date.now().toString(36)}_${random}`;
    }

    function now() {
        return new Date().toISOString();
    }

    async function transaction(storeName, mode, action) {
        const db = await openDatabase();
        return new Promise((resolve, reject) => {
            const tx = db.transaction(storeName, mode);
            const store = tx.objectStore(storeName);
            let result;
            try {
                result = action(store);
            } catch (error) {
                reject(error);
                tx.abort();
                return;
            }
            tx.oncomplete = () => resolve(result);
            tx.onerror = () => reject(tx.error || new Error(`No se pudo acceder a ${storeName}.`));
            tx.onabort = () => reject(tx.error || new Error(`La operación sobre ${storeName} fue cancelada.`));
        });
    }

    function requestValue(request) {
        return new Promise((resolve, reject) => {
            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    }

    async function getAll(storeName) {
        const db = await openDatabase();
        return new Promise((resolve, reject) => {
            const tx = db.transaction(storeName, 'readonly');
            const request = tx.objectStore(storeName).getAll();
            request.onsuccess = () => resolve(request.result || []);
            request.onerror = () => reject(request.error || new Error(`No se pudo leer ${storeName}.`));
        });
    }

    async function getDocument(id) {
        const db = await openDatabase();
        return requestValue(db.transaction('documents', 'readonly').objectStore('documents').get(id));
    }

    async function putDocument(document) {
        const db = await openDatabase();
        const value = {
            id: document.id || uid('note'),
            type: 'note',
            name: typeof document.name === 'string' && document.name.trim() ? document.name.trim().slice(0, 80) : 'Nota sin título',
            content: typeof document.content === 'string' ? document.content : '',
            color: NOTE_COLORS.includes(document.color) ? document.color : 'slate',
            createdAt: document.createdAt || now(),
            updatedAt: now()
        };
        await new Promise((resolve, reject) => {
            const tx = db.transaction('documents', 'readwrite');
            tx.objectStore('documents').put(value);
            tx.oncomplete = resolve;
            tx.onerror = () => reject(tx.error || new Error('No se pudo guardar la nota.'));
        });
        return value;
    }

    async function deleteDocument(id) {
        const db = await openDatabase();
        await new Promise((resolve, reject) => {
            const tx = db.transaction('documents', 'readwrite');
            tx.objectStore('documents').delete(id);
            tx.oncomplete = resolve;
            tx.onerror = () => reject(tx.error || new Error('No se pudo eliminar la nota.'));
        });
    }

    async function createDocument(name) {
        return putDocument({ name: name || 'Nota nueva', content: '' });
    }

    async function getTaskList(id) {
        const db = await openDatabase();
        return requestValue(db.transaction('taskLists', 'readonly').objectStore('taskLists').get(id));
    }

    async function putTaskList(list) {
        const db = await openDatabase();
        const value = {
            id: list.id || uid('tasks'),
            name: typeof list.name === 'string' && list.name.trim() ? list.name.trim().slice(0, 80) : 'Lista de tareas',
            tasks: Array.isArray(list.tasks) ? list.tasks.map(task => ({
                id: task.id || uid('task'),
                text: typeof task.text === 'string' ? task.text.slice(0, 500) : '',
                done: !!task.done,
                createdAt: task.createdAt || now()
            })) : [],
            createdAt: list.createdAt || now(),
            updatedAt: now()
        };
        await new Promise((resolve, reject) => {
            const tx = db.transaction('taskLists', 'readwrite');
            tx.objectStore('taskLists').put(value);
            tx.oncomplete = resolve;
            tx.onerror = () => reject(tx.error || new Error('No se pudo guardar la lista.'));
        });
        return value;
    }

    async function deleteTaskList(id) {
        const db = await openDatabase();
        await new Promise((resolve, reject) => {
            const tx = db.transaction('taskLists', 'readwrite');
            tx.objectStore('taskLists').delete(id);
            tx.oncomplete = resolve;
            tx.onerror = () => reject(tx.error || new Error('No se pudo eliminar la lista.'));
        });
    }

    async function ensureDefaultTaskList() {
        const lists = await getAll('taskLists');
        if (lists.length) return lists.sort((a, b) => (a.createdAt || '').localeCompare(b.createdAt || ''))[0];
        return putTaskList({ name: 'Lista de tareas', tasks: [] });
    }

    async function getSession() {
        const db = await openDatabase();
        return requestValue(db.transaction('workspace', 'readonly').objectStore('workspace').get('session'));
    }

    async function putSession(windows) {
        const db = await openDatabase();
        const value = { id: 'session', windows: Array.isArray(windows) ? windows : [], updatedAt: now() };
        await new Promise((resolve, reject) => {
            const tx = db.transaction('workspace', 'readwrite');
            tx.objectStore('workspace').put(value);
            tx.oncomplete = resolve;
            tx.onerror = () => reject(tx.error || new Error('No se pudo guardar la sesión.'));
        });
        return value;
    }

    function validDate(value) {
        return typeof value === 'string' && !Number.isNaN(Date.parse(value));
    }

    function validateWorkspace(payload) {
        if (!payload || payload.version !== 1) throw new Error('La sección Workspace de la copia no es válida.');
        if (!Array.isArray(payload.documents) || !Array.isArray(payload.taskLists) || payload.documents.length > 500 || payload.taskLists.length > 200) {
            throw new Error('La copia contiene datos de Workspace no válidos.');
        }
        const documents = payload.documents.map(document => {
            if (!document || typeof document.id !== 'string' || !document.id || typeof document.name !== 'string' || typeof document.content !== 'string') {
                throw new Error('La copia contiene una nota no válida.');
            }
            if (document.content.length > 500000 || document.name.length > 80) throw new Error('La copia contiene una nota demasiado grande.');
            return {
                id: document.id,
                type: 'note',
                name: document.name,
                content: document.content,
                color: NOTE_COLORS.includes(document.color) ? document.color : 'slate',
                createdAt: validDate(document.createdAt) ? document.createdAt : now(),
                updatedAt: validDate(document.updatedAt) ? document.updatedAt : now()
            };
        });
        const taskLists = payload.taskLists.slice(0, 1).map(list => {
            if (!list || typeof list.id !== 'string' || !list.id || typeof list.name !== 'string' || !Array.isArray(list.tasks) || list.tasks.length > 5000) {
                throw new Error('La copia contiene una lista no válida.');
            }
            return {
                id: list.id,
                name: list.name.slice(0, 80),
                tasks: list.tasks.map(task => {
                    if (!task || typeof task.id !== 'string' || typeof task.text !== 'string') throw new Error('La copia contiene una tarea no válida.');
                    return { id: task.id, text: task.text.slice(0, 500), done: !!task.done, createdAt: validDate(task.createdAt) ? task.createdAt : now() };
                }),
                createdAt: validDate(list.createdAt) ? list.createdAt : now(),
                updatedAt: validDate(list.updatedAt) ? list.updatedAt : now()
            };
        });
        return { documents, taskLists };
    }

    async function exportBackup() {
        const taskLists = await getAll('taskLists');
        return {
            version: 1,
            documents: await getAll('documents'),
            taskLists: taskLists.slice(0, 1)
        };
    }

    async function importBackup(payload) {
        const backup = validateWorkspace(payload);
        const db = await openDatabase();
        await new Promise((resolve, reject) => {
            const tx = db.transaction(['documents', 'taskLists'], 'readwrite');
            const documentStore = tx.objectStore('documents');
            const listStore = tx.objectStore('taskLists');
            backup.documents.forEach(document => documentStore.put(document));
            backup.taskLists.forEach(list => listStore.put(list));
            tx.oncomplete = resolve;
            tx.onerror = () => reject(tx.error || new Error('No se pudieron importar los documentos del Workspace.'));
        });
        window.dispatchEvent(new CustomEvent('homescreen:workspace-change'));
    }

    async function requestPersistence() {
        try {
            if (navigator.storage && typeof navigator.storage.persist === 'function') return await navigator.storage.persist();
        } catch (_) {}
        return false;
    }

    window.HomescreenWorkspace = Object.freeze({
        dbName: DB_NAME,
        openDatabase,
        closeDatabase,
        uid,
        getAllDocuments: () => getAll('documents'),
        getDocument,
        createDocument,
        putDocument,
        deleteDocument,
        getAllTaskLists: () => getAll('taskLists'),
        getTaskList,
        putTaskList,
        createTaskList: name => putTaskList({ name: name || 'Lista de tareas', tasks: [] }),
        deleteTaskList,
        ensureDefaultTaskList,
        getSession,
        putSession,
        exportBackup,
        validateBackup: validateWorkspace,
        importBackup,
        requestPersistence
    });
})();
