const API_URL = "http://127.0.0.1:8000";
let currentSessionId = null;

window.onload = async () => {
    try {
        await loadHistoryList();
        await createNewChat();
    } catch(e) { console.error("Initialization Failed:", e); }
};

function toggleEmptyState(show) {
    const el = document.getElementById('emptyState');
    if (el) el.style.display = show ? 'block' : 'none';
}

async function loadHistoryList() {
    try {
        const res = await fetch(`${API_URL}/history/list`);
        if(!res.ok) throw new Error("Backend error");
        const sessions = await res.json();
        const list = document.getElementById('historyList');
        list.innerHTML = "";
        sessions.forEach(sess => {
            const li = document.createElement('li');
            li.className = `history-item ${sess.id === currentSessionId ? 'active' : ''}`;
            li.onclick = function() { loadChat(sess.id); };
            li.innerHTML = `
                <span style="overflow:hidden; text-overflow:ellipsis;">${sess.title}</span>
                <button class="delete-btn" onclick="deleteChat(event, '${sess.id}')">&times;</button>
            `;
            list.appendChild(li);
        });
    } catch(e) { console.error(e); }
}

async function createNewChat() {
    try {
        const res = await fetch(`${API_URL}/chat/new`, { method: "POST" });
        const data = await res.json();
        currentSessionId = data.session_id;
        document.getElementById('chat-container').innerHTML = '';
        
        const container = document.getElementById('chat-container');
        container.innerHTML = `
            <div style="text-align:center; color:#9ca3af; margin-top:50px;" id="emptyState">
                <p>Select a document and ask a question to begin.</p>
            </div>`;

        document.getElementById('currentChatTitle').innerText = "New Chat";
        toggleEmptyState(true);
        checkIndexStatus(); 
        loadHistoryList();
    } catch(e) { console.error(e); }
}

async function loadChat(sessId) {
    currentSessionId = sessId;
    const res = await fetch(`${API_URL}/history/${sessId}`);
    const data = await res.json();
    
    document.getElementById('currentChatTitle').innerText = data.title || "Untitled";
    const container = document.getElementById('chat-container');
    container.innerHTML = "";
    
    container.innerHTML += `
        <div style="text-align:center; color:#9ca3af; margin-top:50px; display:none;" id="emptyState">
            <p>Select a document and ask a question to begin.</p>
        </div>`;

    if (!data.messages || data.messages.length === 0) {
            toggleEmptyState(true);
    } else {
            toggleEmptyState(false);
            data.messages.forEach(msg => renderMessage(msg.role, msg.content, msg.sources));
    }
    checkIndexStatus(); 
    loadHistoryList(); 
}

async function deleteChat(e, sessId) {
    e.stopPropagation();
    if(!confirm("Delete this chat and its documents?")) return;
    await fetch(`${API_URL}/history/${sessId}`, { method: "DELETE" });
    if(currentSessionId === sessId) createNewChat();
    else loadHistoryList();
}

function renderMessage(role, text, sources=null) {
    toggleEmptyState(false);
    const container = document.getElementById('chat-container');
    const isBot = role === 'bot';
    const div = document.createElement('div');
    div.className = `message-row ${role}`;
    
    let safeText = text || "";
    let contentHtml = isBot ? simpleMarkdown(safeText) : safeText;
    
    if (sources && sources.length > 0) {
        const badges = sources.map(s => `<span class="source-tag">${s}</span>`).join("");
        contentHtml += `<div class="sources-section">📚 Sources: ${badges}</div>`;
    }

    div.innerHTML = `
        ${isBot ? '<div class="avatar bot-avatar">AI</div>' : ''}
        <div class="message-bubble">
            <div class="${isBot ? 'bot-text' : ''}">${contentHtml}</div>
        </div>
        ${!isBot ? '<div class="avatar user-avatar">U</div>' : ''}
    `;
    container.appendChild(div);
    container.scrollTop = container.scrollHeight;
}

async function sendMessage() {
    const input = document.getElementById('userInput');
    const question = input.value.trim();
    if (!question) return;

    renderMessage('user', question);
    input.value = "";

    const container = document.getElementById('chat-container');
    const botRow = document.createElement('div');
    botRow.className = "message-row bot";
    botRow.innerHTML = `
        <div class="avatar bot-avatar">AI</div>
        <div class="message-bubble">
            <div class="bot-text"><span class="cursor"></span></div>
        </div>
    `;
    container.appendChild(botRow);
    const textDiv = botRow.querySelector('.bot-text');
    
    const btn = document.getElementById('sendBtn');
    btn.disabled = true;

    let fullText = "";
    let sourcesText = "";
    let collectingSources = false;

    try {
        const res = await fetch(`${API_URL}/ask`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ question: question, session_id: currentSessionId })
        });

        if (!res.ok) throw new Error("Backend Error");

        const reader = res.body.getReader();
        const decoder = new TextDecoder();

        while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            const chunk = decoder.decode(value, { stream: true });

            if (chunk.includes("__SOURCES__:")) {
                const parts = chunk.split("__SOURCES__:");
                fullText += parts[0];
                collectingSources = true;
                sourcesText += parts[1];
            } else if (collectingSources) {
                sourcesText += chunk;
            } else {
                fullText += chunk;
            }
            
            textDiv.innerHTML = simpleMarkdown(fullText) + '<span class="cursor"></span>';
            container.scrollTop = container.scrollHeight;
        }

        let finalHtml = simpleMarkdown(fullText);
        if (sourcesText) {
            try {
                const srcData = JSON.parse(sourcesText);
                const badges = srcData.map(s => `<span class="source-tag">${s}</span>`).join("");
                finalHtml += `<div class="sources-section">Sources: ${badges}</div>`;
            } catch(e) {}
        }
        textDiv.innerHTML = finalHtml;
        loadHistoryList(); 

    } catch (e) {
        console.error(e);
        textDiv.innerHTML += `<div style="color:red">Error: ${e.message}</div>`;
    } finally {
        btn.disabled = false;
    }
}

function handleEnter(e) { if(e.key === "Enter") sendMessage(); }

function simpleMarkdown(text) {
    if (!text) return "";
    let output = text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

    const codeBlocks = [];
    output = output.replace(/```([\s\S]*?)```/g, (match, code) => {
        codeBlocks.push(`<pre><code>${code}</code></pre>`);
        return `__CODEBLOCK_${codeBlocks.length - 1}__`;
    });

    const lines = output.split('\n');
    let finalHtml = "";
    let tableBuffer = [];
    let inList = false;

    function flushTable() {
        if (tableBuffer.length === 0) return;
        const sepIndex = tableBuffer.findIndex(row => /^[\|\s\-:]+$/.test(row) && row.includes('-'));
        
        if (sepIndex === -1 && tableBuffer.length < 2) {
            finalHtml += tableBuffer.join('<br>') + '<br>';
        } else {
            finalHtml += '<div class="table-wrapper"><table class="chat-table">';
            tableBuffer.forEach((row, i) => {
                if (i === sepIndex) return;
                let cols = row.split('|').map(c => c.trim());
                if (cols[0] === '') cols.shift();
                if (cols[cols.length-1] === '') cols.pop();
                finalHtml += '<tr>';
                const isHeader = sepIndex > -1 && i < sepIndex;
                const tag = isHeader ? 'th' : 'td';
                cols.forEach(col => { finalHtml += `<${tag}>${applyInlineFormatting(col)}</${tag}>`; });
                finalHtml += '</tr>';
            });
            finalHtml += '</table></div>';
        }
        tableBuffer = [];
    }

    lines.forEach(line => {
        const trimmed = line.trim();
        if (trimmed.startsWith('|') && (trimmed.endsWith('|') || trimmed.split('|').length > 2)) {
            if (inList) { finalHtml += "</ul>"; inList = false; }
            tableBuffer.push(trimmed);
        } else if (trimmed.match(/^\s*-\s+/)) {
            flushTable();
            if (!inList) { finalHtml += "<ul>"; inList = true; }
            finalHtml += `<li>${applyInlineFormatting(trimmed.replace(/^\s*-\s+/, ''))}</li>`;
        } else {
            flushTable();
            if (inList) { finalHtml += "</ul>"; inList = false; }
            finalHtml += applyInlineFormatting(line) + '<br>';
        }
    });
    flushTable();
    if (inList) finalHtml += "</ul>";
    output = finalHtml.replace(/__CODEBLOCK_(\d+)__/g, (match, index) => codeBlocks[index]);
    return output;
}

function applyInlineFormatting(text) {
    return text
        .replace(/`([^`]+)`/g, '<code>$1</code>')
        .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
        .replace(/\*(.*?)\*/g, '<em>$1</em>');
}

function openUploadModal() { document.getElementById('uploadModal').style.display = 'flex'; }
function closeUploadModal() { document.getElementById('uploadModal').style.display = 'none'; }

async function checkIndexStatus() {
    if (!currentSessionId) return;
    try {
        const res = await fetch(`${API_URL}/system/status/${currentSessionId}`);
        const data = await res.json();
        const statusSpan = document.getElementById('indexStatus');
        statusSpan.innerText = data.index_exists ? "Active" : "Empty";
        statusSpan.style.color = data.index_exists ? "green" : "gray";
    } catch(e) { console.error("Status check failed", e); }
}

async function uploadFiles() {
    const fileInput = document.getElementById('fileInput');
    const status = document.getElementById('uploadStatus');
    const btn = document.getElementById('doUploadBtn');
    const mode = document.querySelector('input[name="ingestMode"]:checked').value;

    if (!fileInput.files.length) return alert("Select files first");
    
    const formData = new FormData();
    for (let f of fileInput.files) formData.append("files", f);
    formData.append("action", mode);
    formData.append("session_id", currentSessionId);

    btn.disabled = true; status.innerText = "Ingesting...";
    try {
        const res = await fetch(`${API_URL}/upload`, { method: "POST", body: formData });
        const data = await res.json();
        status.innerText = `Success: ${data.chunks} chunks added.`;
        checkIndexStatus();
    } catch(e) { status.innerText = "Error: " + e.message; }
    finally { btn.disabled = false; }
}

async function clearDB() {
    if(!confirm("Clear documents for this chat?")) return;
    await fetch(`${API_URL}/system/clear/${currentSessionId}`, { method: "POST" });
    alert("Cleared"); checkIndexStatus();
}   