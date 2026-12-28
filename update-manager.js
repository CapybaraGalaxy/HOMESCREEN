let currentRegistration = null;
const PENDING_UPDATE_KEY = "homescreen.update.pendingNotification.v1";
const UPDATE_NOTIFICATIONS_KEY = "homescreen.notifications.updates.v1";
const MAX_UPDATE_NOTIFICATIONS = 30;
const activationRequests = new WeakSet();
let updateReloadStarted = false;

function showHomescreenToast(message, duration = 2600) {
    const existingToast = document.getElementById("homescreenToast");
    if (existingToast) {
        existingToast.remove();
    }

    const toast = document.createElement("div");
    toast.id = "homescreenToast";
    toast.innerHTML = `<span>${message}</span>`;
    document.body.appendChild(toast);

    requestAnimationFrame(() => {
        toast.classList.add("show");
    });

    window.setTimeout(() => {
        toast.classList.remove("show");
        window.setTimeout(() => toast.remove(), 250);
    }, duration);
}

async function getVersionInfo() {
    try {
        const response = await fetch("./version.json", { cache: "no-store" });
        if (!response.ok) {
            throw new Error(`No se pudo cargar version.json: ${response.status}`);
        }
        const info = await response.json();
        if (!info || typeof info !== "object" || !Array.isArray(info.releases)) {
            throw new Error("version.json no contiene el array releases");
        }
        return info;
    } catch (error) {
        const versionTag = document.getElementById("versionTag");
        const localVersion = versionTag?.textContent.trim();
        if (!localVersion) {
            throw error;
        }
        return { releases: [], currentVersion: localVersion, localBuild: true };
    }
}

function getUpdateHighlights(info) {
    const latestRelease = info.releases[0];
    if (!latestRelease) return [];
    return (Array.isArray(latestRelease.sections) ? latestRelease.sections : [])
        .flatMap(section => String(section.content || "").split(/\n+/))
        .map(line => line.trim())
        .filter(line => line && !/^#{1,6}\s/.test(line))
        .map(line => line.replace(/^[-*+]\s+/, "").replace(/\*\*(.*?)\*\*/g, "$1").replace(/`([^`]+)`/g, "$1"))
        .slice(0, 3);
}

function createUpdateNotification(info) {
    const release = info?.releases?.[0];
    const version = String(release?.version || "").trim();
    if (!version) return null;

    const versionId = version.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 100);
    if (!versionId) return null;

    const highlights = getUpdateHighlights(info).map(item => item.slice(0, 500));
    const message = highlights.length
        ? `Novedades:\n• ${highlights.join("\n• ")}`
        : `Homescreen se ha actualizado a la versión ${version}. Consulta el historial para ver los cambios.`;

    return {
        id: `homescreen-update-${versionId}`,
        type: "update",
        title: `Homescreen actualizado · ${version}`.slice(0, 200),
        message: message.slice(0, 4000),
        date: new Date().toISOString(),
        expiresAt: null,
        icon: "download",
        important: true,
        action: { type: "changelog", version: version.slice(0, 80) }
    };
}

function savePendingUpdateNotification(info) {
    const notification = createUpdateNotification(info);
    if (!notification) return;
    try {
        localStorage.setItem(PENDING_UPDATE_KEY, JSON.stringify(notification));
    } catch (error) {
        console.error("No se pudo guardar la notificación de actualización pendiente.", error);
    }
}

function publishPendingUpdateNotification() {
    try {
        const pendingValue = localStorage.getItem(PENDING_UPDATE_KEY);
        if (!pendingValue) return;
        const pending = JSON.parse(pendingValue);
        if (!pending || typeof pending.id !== "string") {
            throw new Error("La notificación de actualización pendiente no es válida.");
        }

        const storedValue = localStorage.getItem(UPDATE_NOTIFICATIONS_KEY);
        const stored = storedValue ? JSON.parse(storedValue) : [];
        if (!Array.isArray(stored)) {
            throw new Error("El historial local de notificaciones no es válido.");
        }
        const notifications = stored.filter(item => item?.id !== pending.id);
        notifications.unshift(pending);
        localStorage.setItem(
            UPDATE_NOTIFICATIONS_KEY,
            JSON.stringify(notifications.slice(0, MAX_UPDATE_NOTIFICATIONS))
        );
        localStorage.removeItem(PENDING_UPDATE_KEY);
    } catch (error) {
        console.error("No se pudo añadir la actualización al centro de notificaciones.", error);
    }
}

async function activateUpdate(worker, info = null) {
    if (!worker || worker.state !== "installed" || !navigator.serviceWorker.controller ||
        activationRequests.has(worker)) {
        return false;
    }

    activationRequests.add(worker);
    let versionInfo = info;
    if (!versionInfo) {
        try {
            versionInfo = await getVersionInfo();
        } catch (error) {
            console.warn("No se pudieron cargar las novedades de la actualización.", error);
        }
    }
    if (versionInfo) savePendingUpdateNotification(versionInfo);

    try {
        if (worker.state === "installed") {
            worker.postMessage("SKIP_WAITING");
            return true;
        }
    } catch (error) {
        activationRequests.delete(worker);
        console.error("No se pudo activar automáticamente la actualización.", error);
    }
    return false;
}

function reloadAfterUpdate() {
    if (updateReloadStarted) return;
    updateReloadStarted = true;
    publishPendingUpdateNotification();
    window.location.reload();
}

function canUseServiceWorker() {
    if (window.HomescreenAccess && !window.HomescreenAccess.offlineEnabled()) return false;
    if (!("serviceWorker" in navigator)) {
        return false;
    }

    const protocol = window.location.protocol;
    const hostname = window.location.hostname;

    return protocol === "https:" || (
        protocol === "http:" && (
            hostname === "localhost" ||
            hostname === "127.0.0.1" ||
            hostname === "::1" ||
            hostname === "[::1]"
        )
    );
}

async function ensureRegistration() {
    if (!canUseServiceWorker()) return null;
    if (currentRegistration) {
        return currentRegistration;
    }

    currentRegistration = await navigator.serviceWorker.getRegistration();

    if (!currentRegistration) {
        currentRegistration = await navigator.serviceWorker.register("./service-worker.js");
    }

    return currentRegistration;
}

async function checkForUpdates(options = {}) {
    const { showToast = false, registration = null } = options;

    let versionInfo;
    try {
        versionInfo = await getVersionInfo();
    } catch (error) {
        console.warn("No se pudo determinar la versión de Homescreen:", error);
        if (showToast) {
            showHomescreenToast("No se pudo determinar la versión instalada.");
        }
        return { available: false, checked: false, reason: "version-unavailable" };
    }

    if (versionInfo.localBuild) {
        return { available: false, checked: false, reason: "local-build" };
    }

    if (!canUseServiceWorker()) {
        if (showToast) {
            await new Promise(resolve => setTimeout(resolve, 700));
            showHomescreenToast("No se pueden comprobar actualizaciones en este navegador.");
        }
        return { available: false, checked: false };
    }

    const activeRegistration = registration || await ensureRegistration();

    if (!activeRegistration) {
        if (showToast) {
            await new Promise(resolve => setTimeout(resolve, 700));
            showHomescreenToast("No se encontró el servicio de actualizaciones.");
        }
        return { available: false, checked: false };
    }

    try {
        await activeRegistration.update();
    } catch (error) {
        console.warn("No se pudo comprobar la actualización:", error);
        if (showToast) {
            showHomescreenToast("No se pudo comprobar si hay actualizaciones. Revisa tu conexión.");
        }
        return { available: false, checked: false };
    }

    if (activeRegistration.waiting) {
        await activateUpdate(activeRegistration.waiting, versionInfo);
        return { available: true, checked: true };
    }

    if (showToast) {
        showHomescreenToast("✓ Ya tienes la última versión");
    }

    return { available: false, checked: true };
}

window.checkForUpdates = checkForUpdates;
window.showHomescreenToast = showHomescreenToast;
window.getVersionInfo = getVersionInfo;

(() => {
    if (!("serviceWorker" in navigator)) {
        return;
    }

    navigator.serviceWorker.addEventListener("message", event => {
        if (event.data === "RELOAD_AFTER_UPDATE") {
            reloadAfterUpdate();
        }
    });

    const hadController = Boolean(navigator.serviceWorker.controller);
    navigator.serviceWorker.addEventListener("controllerchange", () => {
        if (hadController && navigator.serviceWorker.controller) {
            reloadAfterUpdate();
        }
    });

    ensureRegistration()
        .then(registration => {
            if (!registration) {
                return;
            }

            registration.addEventListener("updatefound", () => {
                const installing = registration.installing;
                if (!installing) {
                    return;
                }

                installing.addEventListener("statechange", () => {
                    if (
                        installing.state === "installed" &&
                        navigator.serviceWorker.controller
                    ) {
                        void activateUpdate(installing);
                    }
                });
            });

            return checkForUpdates({ showToast: false, registration });
        })
        .catch(error => {
            console.warn("No se pudo inicializar el gestor de actualizaciones:", error);
        });

    window.setInterval(() => {
        if (!document.hidden) checkForUpdates();
    }, 30 * 60 * 1000);
    window.addEventListener("online", () => checkForUpdates());
    document.addEventListener("visibilitychange", () => {
        if (!document.hidden) checkForUpdates();
    });
})();