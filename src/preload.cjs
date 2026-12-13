const { contextBridge, ipcRenderer } = require('electron');

const allowed = new Set([
  'profile', 'appearance:theme', 'agenda:format', 'agenda:generate', 'prepare:generate', 'agenda:item', 'agenda:fill-timing', 'agenda:print', 'agenda:pdf', 'agenda:open-workbook', 'meeting:new', 'meeting:save', 'meeting:preview', 'agenda:rehearse', 'meeting:export',
  'workbook:import', 'workbook:connect', 'google:pick', 'google:refresh', 'google:disconnect', 'image:choose', 'member:save', 'script:save',
  'account:status', 'account:login', 'kakao:preview', 'cli:detect', 'chat:models', 'chat:new', 'chat:send', 'chat:source', 'chat:stop', 'guide:host-script', 'pathways:open', 'pathways:list', 'pathways:progress',
  'pathways:resources', 'pathways:show', 'pathways:save', 'show:displays', 'show:start', 'show:current', 'show:control',
]);

contextBridge.exposeInMainWorld('club', {
  call(name, payload) {
    if (!allowed.has(name)) throw new Error('Unknown application action.');
    return ipcRenderer.invoke(name, payload);
  },
  subscribe(name, callback) {
    if (name !== 'show:update' && name !== 'chat:delta') throw new Error('Unknown application event.');
    const listener = (_, payload) => callback(payload);
    ipcRenderer.on(name, listener);
    return () => ipcRenderer.removeListener(name, listener);
  },
});
