// Variables globales
let currentGoal = 0;
let contributions = [];
let isFirebaseConnected = false;

// Chargement des données au démarrage
document.addEventListener('DOMContentLoaded', function() {
    initFirebase();
    setupEventListeners();
    setInitialFocus();
});

// Initialisation Firebase
function initFirebase() {
    if (window.database && window.firebaseUtils) {
        isFirebaseConnected = true;
        updateSyncStatus('🔗 Connecté');
        loadDataFromFirebase();
    } else {
        setTimeout(initFirebase, 100);
    }
}

// Configuration des event listeners
function setupEventListeners() {
    // Modal
    const successModal = document.getElementById('successModal');
    if (successModal) {
        successModal.addEventListener('click', function(event) {
            if (event.target === this) {
                closeModal();
            }
        });
    }
    
    // Validation des champs numériques
    const goalAmount = document.getElementById('goalAmount');
    const contributionAmount = document.getElementById('contributionAmount');
    
    if (goalAmount) {
        goalAmount.addEventListener('input', function() {
            this.value = this.value.replace(/[^0-9]/g, '');
        });
    }
    
    if (contributionAmount) {
        contributionAmount.addEventListener('input', function() {
            this.value = this.value.replace(/[^0-9]/g, '');
        });
    }
    
    // Gestion des touches
    document.addEventListener('keydown', function(event) {
        if (event.key === 'Enter') {
            const activeElement = document.activeElement;
            
            if (activeElement && activeElement.id === 'goalAmount') {
                setGoal();
            } else if (activeElement && (activeElement.id === 'participantName' || activeElement.id === 'contributionAmount')) {
                addContribution();
            }
        }
        
        if (event.key === 'Escape') {
            closeModal();
        }
    });
}

// Mise à jour du statut de synchronisation
function updateSyncStatus(status) {
    const syncStatus = document.getElementById('syncStatus');
    if (syncStatus) {
        syncStatus.textContent = status;
    }
}

// Chargement des données depuis Firebase
function loadDataFromFirebase() {
    if (!isFirebaseConnected) return;

    const { ref, onValue } = window.firebaseUtils;
    const dataRef = ref(window.database, 'almourid');

    onValue(dataRef, (snapshot) => {
        const data = snapshot.val();
        if (data) {
            currentGoal = data.goal || 0;
            contributions = data.contributions || [];
            
            if (currentGoal > 0) {
                showProgressSections();
                updateDisplay();
            }
        }
    }, (error) => {
        console.error('Erreur Firebase:', error);
        updateSyncStatus('❌ Erreur');
    });
}

// Sauvegarde des données dans Firebase
function saveDataToFirebase() {
    if (!isFirebaseConnected) return;

    const { ref, set } = window.firebaseUtils;
    const dataRef = ref(window.database, 'almourid');

    const data = {
        goal: currentGoal,
        contributions: contributions,
        lastUpdate: Date.now()
    };

    set(dataRef, data)
        .then(() => {
            updateSyncStatus('✅ Sauvegardé');
            setTimeout(() => updateSyncStatus('🔗 Connecté'), 2000);
        })
        .catch((error) => {
            console.error('Erreur de sauvegarde:', error);
            updateSyncStatus('❌ Erreur');
        });
}

// Définir l'objectif
function setGoal() {
    const goalInput = document.getElementById('goalAmount');
    const goal = parseInt(goalInput.value);

    if (!goal || goal <= 0) {
        alert('Veuillez entrer un objectif valide !');
        return;
    }

    currentGoal = goal;
    contributions = []; // Reset des contributions
    
    saveDataToFirebase();
    showProgressSections();
    updateDisplay();
    
    goalInput.value = '';
    
    // Animation d'entrée
    animateElementIn('progressSection');
    animateElementIn('contributionSection');
    animateElementIn('contributionsList');
}

// Réinitialiser l'objectif
function resetGoal() {
    if (confirm('Êtes-vous sûr de vouloir recommencer avec un nouvel objectif ? Toutes les contributions seront perdues.')) {
        currentGoal = 0;
        contributions = [];
        
        saveDataToFirebase();
        hideProgressSections();
        
        const goalAmount = document.getElementById('goalAmount');
        const participantName = document.getElementById('participantName');
        const contributionAmount = document.getElementById('contributionAmount');
        
        if (goalAmount) goalAmount.value = '';
        if (participantName) participantName.value = '';
        if (contributionAmount) contributionAmount.value = '';
    }
}

// Ajouter une contribution
function addContribution() {
    const nameInput = document.getElementById('participantName');
    const amountInput = document.getElementById('contributionAmount');
    
    const name = nameInput.value.trim();
    const amount = parseInt(amountInput.value);

    if (!name) {
        alert('Veuillez entrer un nom !');
        if (nameInput) nameInput.focus();
        return;
    }

    if (!amount || amount <= 0) {
        alert('Veuillez entrer un montant valide !');
        if (amountInput) amountInput.focus();
        return;
    }

    const contribution = {
        id: Date.now(),
        name: name,
        amount: amount,
        timestamp: new Date().toLocaleString('fr-FR')
    };

    contributions.push(contribution);
    saveDataToFirebase();
    updateDisplay();

    // Reset des champs
    nameInput.value = '';
    amountInput.value = '';
    if (nameInput) nameInput.focus();

    // Animation de la nouvelle contribution
    setTimeout(() => {
        const newContributionElement = document.querySelector('.contribution-item:last-child');
        if (newContributionElement) {
            newContributionElement.style.transform = 'translateX(-20px)';
            newContributionElement.style.opacity = '0';
            setTimeout(() => {
                newContributionElement.style.transition = 'all 0.5s ease';
                newContributionElement.style.transform = 'translateX(0)';
                newContributionElement.style.opacity = '1';
            }, 100);
        }
    }, 100);

    // Vérifier si l'objectif est atteint
    checkGoalCompletion();
}

// Supprimer une contribution
function deleteContribution(id) {
    const contribution = contributions.find(c => c.id === id);
    if (contribution && confirm(`Supprimer la contribution de ${contribution.name} (${contribution.amount}) ?`)) {
        contributions = contributions.filter(c => c.id !== id);
        saveDataToFirebase();
        updateDisplay();
    }
}

// Effacer toutes les contributions
function clearContributions() {
    if (contributions.length === 0) {
        alert('Aucune contribution à effacer');
        return;
    }
    
    if (confirm('Êtes-vous sûr de vouloir effacer toutes les contributions ?')) {
        contributions = [];
        saveDataToFirebase();
        updateDisplay();
    }
}

// Mettre à jour l'affichage
function updateDisplay() {
    if (currentGoal <= 0) return;
    
    const totalContribution = contributions.reduce((sum, c) => sum + c.amount, 0);
    const percentage = Math.min((totalContribution / currentGoal) * 100, 100);
    const remaining = Math.max(currentGoal - totalContribution, 0);

    // Mise à jour des éléments d'objectif
    const displayGoal = document.getElementById('displayGoal');
    const goalText = document.getElementById('goalText');
    const currentTotal = document.getElementById('currentTotal');
    const progressPercent = document.getElementById('progressPercent');
    const participantCount = document.getElementById('participantCount');
    const remainingElement = document.getElementById('remaining');
    const completionRate = document.getElementById('completionRate');
    
    if (displayGoal) displayGoal.textContent = formatNumber(currentGoal);
    if (goalText) goalText.textContent = formatNumber(currentGoal);
    if (currentTotal) currentTotal.textContent = formatNumber(totalContribution);
    if (progressPercent) progressPercent.textContent = Math.round(percentage);
    if (participantCount) participantCount.textContent = getUniqueParticipants().length;
    if (remainingElement) remainingElement.textContent = formatNumber(remaining);
    if (completionRate) completionRate.textContent = Math.round(percentage) + '%';
    
    // Mise à jour de la barre de progression
    const progressFill = document.getElementById('progressFill');
    if (progressFill) {
        progressFill.style.width = percentage + '%';
        
        // Changement de couleur selon le pourcentage
        if (percentage >= 100) {
            progressFill.style.background = 'linear-gradient(135deg, #ffd700 0%, #ff8c00 100%)';
        } else if (percentage >= 75) {
            progressFill.style.background = 'linear-gradient(135deg, #11998e 0%, #38ef7d 100%)';
        } else if (percentage >= 50) {
            progressFill.style.background = 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)';
        } else {
            progressFill.style.background = 'linear-gradient(135deg, #ff416c 0%, #ff4b2b 100%)';
        }
    }
    
    // Mise à jour de la liste des contributions
    updateContributionsList();
}

// Mettre à jour la liste des contributions
function updateContributionsList() {
    const container = document.getElementById('contributionsContainer');
    if (!container) return;
    
    if (contributions.length === 0) {
        container.innerHTML = '<p style="text-align: center; color: #666; font-style: italic;">Aucune contribution pour le moment</p>';
        return;
    }
    
    // Trier les contributions par timestamp (plus récentes en premier)
    const sortedContributions = [...contributions].sort((a, b) => b.id - a.id);
    
    container.innerHTML = sortedContributions.map(contribution => `
        <div class="contribution-item">
            <div class="contribution-info">
                <h4><i class="fas fa-user"></i> ${escapeHtml(contribution.name)}</h4>
                <div class="time"><i class="fas fa-clock"></i> ${contribution.timestamp}</div>
            </div>
            <div style="display: flex; align-items: center;">
                <span class="contribution-amount">+${formatNumber(contribution.amount)}</span>
                <button class="delete-btn" onclick="deleteContribution(${contribution.id})" title="Supprimer">
                    <i class="fas fa-times"></i>
                </button>
            </div>
        </div>
    `).join('');
}

// Obtenir les participants uniques
function getUniqueParticipants() {
    const uniqueNames = [...new Set(contributions.map(c => c.name.toLowerCase()))];
    return uniqueNames;
}

// Vérification de l'accomplissement de l'objectif
function checkGoalCompletion() {
    const totalContribution = contributions.reduce((sum, c) => sum + c.amount, 0);
    if (totalContribution >= currentGoal) {
        setTimeout(() => {
            showSuccessModal();
            createConfetti();
        }, 500);
    }
}

// Afficher les sections de progression
function showProgressSections() {
    const goalSetup = document.getElementById('goalSetup');
    const progressSection = document.getElementById('progressSection');
    const contributionSection = document.getElementById('contributionSection');
    const contributionsList = document.getElementById('contributionsList');
    
    if (goalSetup) goalSetup.style.display = 'none';
    if (progressSection) progressSection.style.display = 'block';
    if (contributionSection) contributionSection.style.display = 'block';
    if (contributionsList) contributionsList.style.display = 'block';
}

// Masquer les sections de progression
function hideProgressSections() {
    const goalSetup = document.getElementById('goalSetup');
    const progressSection = document.getElementById('progressSection');
    const contributionSection = document.getElementById('contributionSection');
    const contributionsList = document.getElementById('contributionsList');
    
    if (goalSetup) goalSetup.style.display = 'block';
    if (progressSection) progressSection.style.display = 'none';
    if (contributionSection) contributionSection.style.display = 'none';
    if (contributionsList) contributionsList.style.display = 'none';
}

// Affichage du modal de succès
function showSuccessModal() {
    const modalGoal = document.getElementById('modalGoal');
    const successModal = document.getElementById('successModal');
    
    if (modalGoal) modalGoal.textContent = formatNumber(currentGoal);
    if (successModal) successModal.style.display = 'block';
}

// Fermeture du modal
function closeModal() {
    const successModal = document.getElementById('successModal');
    if (successModal) successModal.style.display = 'none';
}

// Création d'animation confetti
function createConfetti() {
    const container = document.getElementById('confettiContainer');
    if (!container) return;
    
    const colors = ['#ff416c', '#ff4b2b', '#11998e', '#38ef7d', '#667eea', '#764ba2', '#ffd700', '#ff8c00'];
    
    for (let i = 0; i < 100; i++) {
        setTimeout(() => {
            const confetti = document.createElement('div');
            confetti.className = 'confetti';
            confetti.style.left = Math.random() * 100 + '%';
            confetti.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
            confetti.style.animationDelay = Math.random() * 2 + 's';
            confetti.style.animationDuration = (Math.random() * 3 + 2) + 's';
            
            container.appendChild(confetti);
            
            // Supprimer l'élément après l'animation
            setTimeout(() => {
                if (confetti.parentNode) {
                    confetti.parentNode.removeChild(confetti);
                }
            }, 5000);
        }, i * 50);
    }
}

// Animation d'entrée pour les éléments
function animateElementIn(elementId) {
    const element = document.getElementById(elementId);
    if (!element) return;
    
    element.style.opacity = '0';
    element.style.transform = 'translateY(20px)';
    
    setTimeout(() => {
        element.style.transition = 'all 0.5s ease';
        element.style.opacity = '1';
        element.style.transform = 'translateY(0)';
    }, 100);
}

// Fonctions utilitaires
function formatNumber(number) {
    return new Intl.NumberFormat('fr-FR').format(number);
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Auto-focus sur le premier champ visible
function setInitialFocus() {
    const goalAmount = document.getElementById('goalAmount');
    const participantName = document.getElementById('participantName');
    
    if (goalAmount && goalAmount.offsetParent !== null) {
        goalAmount.focus();
    } else if (participantName && participantName.offsetParent !== null) {
        participantName.focus();
    }
}
