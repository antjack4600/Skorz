/**
 * Skorz — Electron preload script
 *
 * Runs in an isolated context between the renderer and the main process.
 * Exposes only safe APIs to the renderer via contextBridge. The renderer
 * cannot access Node or Electron directly.
 */

import { contextBridge, ipcRenderer } from 'electron';

contextBridge.exposeInMainWorld('skorzApi', {
  /**
   * Save a file to the local exports folder.
   * @param {Object} params
   * @param {string} params.fileName
   * @param {string} params.contentBase64
   * @param {string} params.mimeType
   */
  saveFile: (params) => ipcRenderer.invoke('skorz:save-file', params),

  /**
   * List previously saved export files.
   */
  listExports: () => ipcRenderer.invoke('skorz:list-exports'),

  /**
   * Open a file in the default system application.
   * @param {string} filePath
   */
  openFile: (filePath) => ipcRenderer.invoke('skorz:open-file', filePath),
});
