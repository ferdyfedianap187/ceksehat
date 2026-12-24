        /* ==========================================================================
           5. QUICK SYMPTOM CHIPS & LIVE TOGGLE
           ========================================================================== */
        function selectChipCategory(cat, btn) {
            state.activeCategory = cat;
            document.querySelectorAll('.cat-tab').forEach(t => t.classList.remove('active'));
            btn.classList.add('active');
            renderSymptomChips();
        }

        function toggleChips() {
            state.chipsVisible = !state.chipsVisible;
            document.getElementById('chipsList').classList.toggle('hidden', !state.chipsVisible);
            document.getElementById('toggleChipsBtn').textContent = state.chipsVisible ? 'Sembunyikan' : 'Tampilkan';
        }

        function renderSymptomChips() {
            const container = document.getElementById('chipsList');
            container.innerHTML = '';

            const filtered = state.activeCategory === 'ALL'
                ? SYMPTOM_FEATURES
                : SYMPTOM_FEATURES.filter(f => f.cat === state.activeCategory);

            filtered.forEach(f => {
                const btn = document.createElement('button');
                btn.type = 'button';
                btn.className = 'chip-btn' + (state.confirmedSymptoms.has(f.key) ? ' selected' : '');
                btn.textContent = f.label;
                btn.addEventListener('click', () => toggleSymptomLive(f.key));
                container.appendChild(btn);
            });

            const safetyContainer = document.getElementById('safetyChipsList');
            safetyContainer.innerHTML = '';
            const heading = document.createElement('div');
            heading.className = 'safety-chip-heading';
            heading.textContent = 'Tombol tanda bahaya';
            safetyContainer.appendChild(heading);
            SAFETY_ALERT_BUTTONS.forEach(item => {
                const btn = document.createElement('button');
                btn.type = 'button';
                btn.className = 'chip-btn safety-chip';
                btn.textContent = item.label;
                btn.addEventListener('click', () => activateSafetyAlerts([getSafetyAlertById(item.id)]));
                safetyContainer.appendChild(btn);
            });
        }

        function toggleSymptomLive(key) {
            if (state.phase === 'FINISHED') return;
            if (state.confirmedSymptoms.has(key)) {
                state.confirmedSymptoms.delete(key);
            } else {
                state.confirmedSymptoms.add(key);
                state.deniedSymptoms.delete(key);
                if (activateSafetyAlerts(extractSafetyAlertsFromSymptoms([key]))) return;
            }
            renderSymptomChips();
            updateLiveDashboard();
        }

        function removeSymptomPill(key, isPositive) {
            if (isPositive) state.confirmedSymptoms.delete(key);
            else state.deniedSymptoms.delete(key);
            renderSymptomChips();
            updateLiveDashboard();
        }

