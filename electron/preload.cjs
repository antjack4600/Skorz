/**
 * Skorz — Electron preload script
 *
 * Exposes only the confirmed-grade file writer to the isolated renderer.
 * Keep this CommonJS because Electron loads .cjs preload files as CommonJS.
 */

const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('skorzApi', {
  /**
   * Write the confirmed grade spreadsheet and incorrect-answers report.
   * @param {{ result: object, assignment: object }} params
   * @returns {Promise<{ok: boolean, xlsxPath: string, txtPath: string}>}
   */
  saveGradeFiles: (params) => ipcRenderer.invoke('skorz:save-grade-files', params),

  /**
   * Run AI math final-answer vision grading proposal (Slice 2).
   * @param {{ assignment: object, frame?: object, mediaRecord?: object }} params
   * @returns {Promise<{proposal: object, needsReview: boolean, answers: Array}>}
   */
  aiGrade: (params) => ipcRenderer.invoke('skorz:aiGrade', params),

  /**
   * Run AI writing grading proposal for a known Pedalion assignment (Slice 4).
   * @param {{ assignment: object, mediaRecord?: object, writing?: string }} params
   * @returns {Promise<{proposal: object, needsReview: boolean, answers: Array}>}
   */
  aiGradeWriting: (params) => ipcRenderer.invoke('skorz:aiGradeWriting', params),

  /**
   * Run AI open-math grading proposal for a no-known-answer math assignment (Slice 5).
   * @param {{ assignment: object, mediaRecord?: object }} params
   * @returns {Promise<{proposal: object, needsReview: boolean, answers: Array}>}
   */
  aiGradeOpenMath: (params) => ipcRenderer.invoke('skorz:aiGradeOpenMath', params),

  /**
   * Load a Pedalion worksheet PDF+JSON pair by PDF path.
   * @param {{ pdfPath: string }} params
   * @returns {Promise<{ok: boolean, worksheet?: object, assignmentSeed?: object, jsonPath?: string, error?: string}>}
   */
  loadWorksheetPair: (params) => ipcRenderer.invoke('skorz:load-worksheet-pair', params),

  // Secure storage (Electron safeStorage) for PASMS secrets.
  secureGet: (params) => ipcRenderer.invoke('skorz:secure-get', params),
  secureSet: (params) => ipcRenderer.invoke('skorz:secure-set', params),
  secureDelete: (params) => ipcRenderer.invoke('skorz:secure-delete', params),
});
