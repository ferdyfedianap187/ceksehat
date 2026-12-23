        /* ==========================================================================
           3. MESIN NAIVE BAYES (LAPLACE SMOOTHING alpha = 1)
           ========================================================================== */
        let NB_MODEL = null;

        function trainNaiveBayes(dataset) {
            const totalSamples = dataset.length;
            const alpha = 1;
            const classes = [...new Set(dataset.map(r => r.diagnosis))];
            const classStats = {};

            classes.forEach(cls => {
                const rows = dataset.filter(r => r.diagnosis === cls);
                const count = rows.length;
                const prior = count / totalSamples;
                const featureCounts = {};
                const likelihoodYes = {};
                const likelihoodNo = {};

                SYMPTOM_FEATURES.forEach(f => {
                    const yesCount = rows.reduce((acc, r) => acc + (r[f.key] === 1 ? 1 : 0), 0);
                    featureCounts[f.key] = yesCount;
                    likelihoodYes[f.key] = (yesCount + alpha) / (count + 2 * alpha);
                    likelihoodNo[f.key] = ((count - yesCount) + alpha) / (count + 2 * alpha);
                });

                classStats[cls] = { name: cls, count, prior, featureCounts, likelihoodYes, likelihoodNo };
            });

            return { totalSamples, alpha, classes, classStats };
        }

        function predictNaiveBayes(confirmedSet, deniedSet) {
            const evaluatedKeys = (confirmedSet.size > 0 || deniedSet.size > 0)
                ? [...Array.from(confirmedSet), ...Array.from(deniedSet)]
                : [];

            const results = NB_MODEL.classes.map(cls => {
                const stats = NB_MODEL.classStats[cls];
                let score = stats.prior;
                const details = [];

                evaluatedKeys.forEach(key => {
                    const val = confirmedSet.has(key) ? 1 : 0;
                    const prob = val === 1 ? stats.likelihoodYes[key] : stats.likelihoodNo[key];
                    score *= prob;
                    details.push({
                        key,
                        label: getFeatureLabel(key),
                        value: val,
                        countInClass: stats.featureCounts[key],
                        classTotal: stats.count,
                        likelihood: prob
                    });
                });

                return {
                    diagnosis: cls,
                    classCount: stats.count,
                    totalSamples: NB_MODEL.totalSamples,
                    prior: stats.prior,
                    score,
                    details
                };
            });

            const totalScore = results.reduce((sum, r) => sum + r.score, 0);
            results.forEach(r => {
                r.posterior = totalScore > 0 ? r.score / totalScore : 1 / results.length;
                r.percentage = Math.round(r.posterior * 1000) / 10;
            });

            results.sort((a, b) => b.posterior - a.posterior);
            return results;
        }

