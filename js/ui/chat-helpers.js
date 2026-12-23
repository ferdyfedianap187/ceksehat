        /* ==========================================================================
           10. HELPER PESAN CHAT & MODAL DATASET (48 DATA)
           ========================================================================== */
        function addSystemMessage(html) {
            const chat = document.getElementById('chatMessages');
            const row = document.createElement('div');
            row.className = 'msg-row';
            row.innerHTML = `
                <div class="avatar-clinic" aria-hidden="true">CS</div>
                <div class="bubble bubble-system">${html}</div>
            `;
            chat.appendChild(row);
            chat.scrollTop = chat.scrollHeight;
        }

        function addUserMessage(html) {
            const chat = document.getElementById('chatMessages');
            const row = document.createElement('div');
            row.className = 'msg-row user';
            row.innerHTML = `<div class="bubble bubble-user">${html}</div>`;
            chat.appendChild(row);
            chat.scrollTop = chat.scrollHeight;
        }
