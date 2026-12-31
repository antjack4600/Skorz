import { getDrafts } from '../src/draft-store.mjs';
import { buildGradebookEntry, buildStudentMessage } from '../src/gradebook.mjs';

const listEl = document.getElementById('gradebookList');
const countEl = document.getElementById('gradebookCount');
const msgEl = document.getElementById('message');

function showMessage(text, type = 'info') {
  if (!msgEl) return;
  msgEl.textContent = text;
  msgEl.className = `message ${type}`;
}

function esc(s) {
  return String(s ?? '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

function downloadText(filename, text, type = 'text/plain;charset=utf-8') {
  const blob = new Blob([text], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = filename;
  document.body.appendChild(a); a.click(); a.remove();
  URL.revokeObjectURL(url);
}

function toCsv(rows) {
  const escape = (v) => {
    const s = String(v ?? '');
    return /[",\n]/.test(s) ? `"${s.replace(/"/g,'""')}"` : s;
  };
  return rows.map((r) => r.map(escape).join(',')).join('\n');
}

function loadResults() {
  const drafts = getDrafts().filter((d) => d && d.type === 'grading_result');
  drafts.sort((a,b) => String(b.dateGraded||b.confirmedAt||'').localeCompare(String(a.dateGraded||a.confirmedAt||'')));
  return drafts;
}

function render() {
  const results = loadResults();
  countEl.textContent = `${results.length} record${results.length === 1 ? '' : 's'}`;
  if (!results.length) {
    listEl.innerHTML = '<div class="notice">No confirmed grades yet. Confirm a grade in Review and it will appear here.</div>';
    return;
  }
  listEl.innerHTML = results.map((r) => {
    const entry = buildGradebookEntry(r, {});
    const msg = entry.message_body;
    const when = new Date(r.dateGraded || r.confirmedAt || Date.now()).toLocaleString();
    return `
      <article class="gradebook-card" data-id="${esc(r.id)}">
        <div class="gradebook-card-head">
          <div>
            <h2 class="gradebook-name">${esc(r.studentName || 'Unknown')}</h2>
            <p class="gradebook-meta">${esc(r.assignmentName || '')} · ${esc(r.subject || '')} · ${esc(r.gradeLevel || '')}</p>
          </div>
          <div class="gradebook-score">
            <strong>${esc(r.pointsEarned)}/${esc(r.totalPointsPossible)}</strong>
            <span>${Number(r.percent||0).toFixed(2)}% · ${esc(r.letter||'')}</span>
          </div>
        </div>
        <p class="gradebook-meta">Confirmed: ${esc(when)} · Teacher: ${esc(r.confirmedBy || '—')}</p>
        <details class="gradebook-details">
          <summary>Student message / incorrect items</summary>
          <pre class="gradebook-message">${esc(msg)}</pre>
        </details>
        <div class="gradebook-actions">
          <button type="button" class="button button-secondary button-small" data-action="copy" data-id="${esc(r.id)}">Copy message</button>
          <button type="button" class="button button-secondary button-small" data-action="download-msg" data-id="${esc(r.id)}">Download message</button>
          <button type="button" class="button button-secondary button-small" data-action="email" data-id="${esc(r.id)}">Email draft</button>
        </div>
      </article>`;
  }).join('');
}

async function copyText(text) {
  try { await navigator.clipboard.writeText(text); return true; } catch {
    const ta = document.createElement('textarea'); ta.value = text; document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); return true; } catch { return false; } finally { ta.remove(); }
  }
}

listEl.addEventListener('click', async (e) => {
  const btn = e.target.closest('[data-action]');
  if (!btn) return;
  const id = btn.getAttribute('data-id');
  const action = btn.getAttribute('data-action');
  const result = loadResults().find((r) => r.id === id);
  if (!result) return;
  const entry = buildGradebookEntry(result, {});
  if (action === 'copy') {
    const ok = await copyText(entry.message_body);
    showMessage(ok ? 'Message copied.' : 'Could not copy message.', ok ? 'success' : 'error');
  } else if (action === 'download-msg') {
    const safe = (result.studentName || 'student').replace(/[^a-zA-Z0-9._-]+/g, '_');
    downloadText(`Skorz_Message_${safe}_${String(result.dateGraded||'').slice(0,10)}.txt`, entry.message_body);
    showMessage('Message downloaded.', 'success');
  } else if (action === 'email') {
    const subject = encodeURIComponent(`Assignment feedback: ${result.assignmentName || 'Assignment'} - ${result.studentName || 'Student'}`);
    const body = encodeURIComponent(entry.message_body);
    window.location.href = `mailto:?subject=${subject}&body=${body}`;
  }
});

document.getElementById('exportGradebookCsv')?.addEventListener('click', () => {
  const results = loadResults();
  if (!results.length) { showMessage('No grades to export.', 'info'); return; }
  const rows = [['student_name','assignment_name','subject','grade_level','date_graded','points_earned','points_possible','percent','letter','passed','teacher','incorrect_count','message']];
  for (const r of results) {
    const entry = buildGradebookEntry(r, {});
    rows.push([r.studentName, r.assignmentName, r.subject, r.gradeLevel, r.dateGraded, r.pointsEarned, r.totalPointsPossible, r.percent, r.letter, r.passed, r.confirmedBy || '', (entry.incorrect_items||[]).length, entry.message_body]);
  }
  downloadText(`Skorz_Gradebook_${new Date().toISOString().slice(0,10)}.csv`, toCsv(rows), 'text/csv;charset=utf-8');
  showMessage('Gradebook CSV downloaded.', 'success');
});

document.getElementById('copyAllMessages')?.addEventListener('click', async () => {
  const results = loadResults();
  if (!results.length) { showMessage('No messages to copy.', 'info'); return; }
  const all = results.map((r) => buildGradebookEntry(r, {}).message_body).join('\n\n--------------------\n\n');
  const ok = await copyText(all);
  showMessage(ok ? 'All messages copied.' : 'Could not copy messages.', ok ? 'success' : 'error');
});

render();
