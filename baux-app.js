// ==================== CONFIGURATION UTILISATEURS ====================
const UTILISATEURS_PREDEFINIS = [
    { id: '1', nom: 'Administrateur', email: 'admin@DRUH.sn', password: 'admin123', role: 'admin', dateCreation: new Date().toISOString() },
    { id: '2', nom: 'Mme Dia', email: 'dia@DRUH.sn', password: 'motdepasse123', role: 'user', dateCreation: new Date().toISOString() },
    { id: '3', nom: 'Mme Sakho', email: 'sakho@DRUH.sn', password: 'sakho123', role: 'user', dateCreation: new Date().toISOString() },
    { id: '4', nom: 'Mme Guisse', email: 'guisse@DRUH.sn', password: 'guisse123', role: 'user', dateCreation: new Date().toISOString() },
    { id: '5', nom: 'Mme Mbaye', email: 'mbaye@DRUH.sn', password: 'mbaye123', role: 'user', dateCreation: new Date().toISOString() },
    { id: '6', nom: 'Service Urbanisme', email: 'urbanisme@DRUH.sn', password: 'urbanisme123', role: 'user', dateCreation: new Date().toISOString() }
];

const MOT_DE_PASSE_JOURNAL = "urbanisme@thies";

// Variables globales
let currentUser = null;
let allUsers = [];
let allDossiers = [];
let journalActivites = [];
let notifications = [];
let currentEditingDossier = null;
let currentYearFilter = 'all';
let currentDossierCharge = null;

// ==================== INITIALISATION ====================
function initialiserDonnees() {
    const usersStorage = localStorage.getItem('DRUH_users');
    if (!usersStorage) {
        allUsers = UTILISATEURS_PREDEFINIS;
        localStorage.setItem('DRUH_users', JSON.stringify(allUsers));
    } else {
        allUsers = JSON.parse(usersStorage);
    }

    const dossiersStorage = localStorage.getItem('DRUH_dossiers');
    allDossiers = dossiersStorage ? JSON.parse(dossiersStorage) : [];

    const journalStorage = localStorage.getItem('DRUH_journal');
    journalActivites = journalStorage ? JSON.parse(journalStorage) : [];

    const notificationsStorage = localStorage.getItem('DRUH_notifications');
    notifications = notificationsStorage ? JSON.parse(notificationsStorage) : [];

    console.log('✅ Données initialisées:', {
        utilisateurs: allUsers.length,
        dossiers: allDossiers.length,
        journal: journalActivites.length,
        notifications: notifications.length
    });
}

// ==================== FONCTIONS UTILITAIRES ====================
function formaterDateFrancais(dateString) {
    const date = new Date(dateString);
    const options = { day: '2-digit', month: 'long', year: 'numeric' };
    return date.toLocaleDateString('fr-FR', options);
}

function formaterDatePourInput(dateString) {
    const date = new Date(dateString);
    return date.toISOString().split('T')[0];
}

function togglePasswordVisibility() {
    const passwordInput = document.getElementById('loginPassword');
    const toggleButton = document.querySelector('.toggle-password i');
    
    if (passwordInput.type === 'password') {
        passwordInput.type = 'text';
        toggleButton.className = 'fas fa-eye-slash';
    } else {
        passwordInput.type = 'password';
        toggleButton.className = 'fas fa-eye';
    }
}

function showToast(message, type = 'info') {
    const toast = document.createElement('div');
    toast.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 16px 20px;
        border-radius: 12px;
        color: white;
        font-weight: 600;
        z-index: 10000;
        background: ${type === 'success' ? '#10b981' : type === 'error' ? '#ef4444' : type === 'warning' ? '#f59e0b' : '#1e40af'};
        box-shadow: 0 20px 40px -10px rgba(0, 0, 0, 0.15);
        transform: translateX(400px);
        transition: transform 0.3s ease;
        display: flex;
        align-items: center;
        gap: 10px;
        max-width: 400px;
    `;
    
    const icon = type === 'success' ? 'fas fa-check-circle' : 
                type === 'error' ? 'fas fa-exclamation-circle' : 
                type === 'warning' ? 'fas fa-exclamation-triangle' : 'fas fa-info-circle';
    
    toast.innerHTML = `<i class="${icon}"></i><span>${message}</span>`;
    
    document.body.appendChild(toast);
    setTimeout(() => toast.style.transform = 'translateX(0)', 100);
    setTimeout(() => {
        toast.style.transform = 'translateX(400px)';
        setTimeout(() => document.body.removeChild(toast), 300);
    }, 4000);
}

// ==================== AUTHENTIFICATION ====================
function login() {
    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;

    if (!email) {
        showToast('Veuillez sélectionner un utilisateur', 'warning');
        document.getElementById('loginEmail').focus();
        return;
    }

    if (!password) {
        showToast('Veuillez saisir votre mot de passe', 'warning');
        document.getElementById('loginPassword').focus();
        return;
    }

    const user = allUsers.find(u => u.email === email && u.password === password);
    
    if (user) {
        currentUser = user;
        localStorage.setItem('DRUH_session', JSON.stringify(user));
        
        ajouterEntreeJournal('connexion', `Connexion de ${user.nom}`);
        
        document.getElementById('authScreen').style.opacity = '0';
        document.getElementById('authScreen').style.transform = 'scale(0.9)';
        
        setTimeout(() => {
            document.getElementById('authScreen').style.display = 'none';
            document.getElementById('appScreen').style.display = 'block';
            showApp();
        }, 500);
        
    } else {
        showToast('Mot de passe incorrect', 'error');
        document.getElementById('loginPassword').classList.add('shake');
        document.getElementById('loginPassword').style.borderColor = '#ef4444';
        setTimeout(() => {
            document.getElementById('loginPassword').classList.remove('shake');
        }, 500);
    }
}

function logout() {
    if (currentUser) {
        ajouterEntreeJournal('connexion', `Déconnexion de ${currentUser.nom}`);
    }
    
    currentUser = null;
    localStorage.removeItem('DRUH_session');
    
    document.getElementById('appScreen').style.display = 'none';
    document.getElementById('authScreen').style.display = 'flex';
    document.getElementById('authScreen').style.opacity = '1';
    document.getElementById('authScreen').style.transform = 'scale(1)';
    
    document.getElementById('loginPassword').value = '';
    document.getElementById('loginPassword').style.borderColor = '';
}

function showApp() {
    document.getElementById('userWelcome').textContent = `Bienvenue, ${currentUser.nom}`;
    document.getElementById('userAvatar').textContent = currentUser.nom.charAt(0);
    
    if (currentUser.role === 'admin') {
        document.getElementById('btnJournal').style.display = 'flex';
    }
    
    document.getElementById('btn_charger_dossier').style.display = 'flex';
    
    initialiserEvenementsFormulaire();
    chargerHistorique();
    chargerBaseDonnees();
    mettreAJourNotifications();
    mettreAJourStatistiques();
    genererFiltresAnnee();
    
    showToast(`Connexion réussie - ${allDossiers.length} dossiers chargés`, 'success');
}

// ==================== GESTION DES ONGLETS ====================
function openTab(tabName) {
    const tabContents = document.getElementsByClassName('tab-content');
    for (let i = 0; i < tabContents.length; i++) {
        tabContents[i].classList.remove('active');
    }
    
    const tabs = document.getElementsByClassName('nav-tab-baux');
    for (let i = 0; i < tabs.length; i++) {
        tabs[i].classList.remove('active');
    }
    
    document.getElementById(tabName).classList.add('active');
    event.currentTarget.classList.add('active');
    
    if (tabName === 'base-donnees') {
        chargerBaseDonnees();
    } else if (tabName === 'historique') {
        chargerHistorique();
    }
}

// ==================== GESTION DES DOSSIERS ====================
function sauvegarderDossier() {
    if (!currentUser) {
        showToast('Veuillez vous connecter', 'error');
        return;
    }

    const formulaire = document.getElementById('bailForm');
    if (!formulaire.checkValidity()) {
        showToast('Veuillez remplir tous les champs obligatoires', 'warning');
        formulaire.reportValidity();
        return;
    }

    const nouveauDossier = {
        id: currentDossierCharge ? currentDossierCharge.id : Date.now().toString(),
        reference: document.getElementById('reference').value + '/MFB/DGID/CSF-TH/BDOM',
        nom_prenom: document.getElementById('nom_prenom').value,
        civilite: document.getElementById('civilite').value,
        commune: document.getElementById('commune').value,
        lotissement: document.getElementById('lotissement').value,
        numero_lot: document.getElementById('numero_lot').value,
        superficie: document.getElementById('superficie').value,
        titre_domaine: document.getElementById('titre_domaine').value,
        usage: document.getElementById('usage').value,
        date_reference: document.getElementById('date_reference').value,
        observation: document.getElementById('observation').value,
        motif: document.getElementById('motif').value,
        avis: document.getElementById('avis').value,
        chemin_scan: document.getElementById('chemin_scan').value,
        statut_document: 'en_attente',
        createur: currentUser.nom,
        createurId: currentUser.id,
        date_creation: currentDossierCharge ? currentDossierCharge.date_creation : new Date().toISOString(),
        date_modification: new Date().toISOString()
    };

    if (currentDossierCharge) {
        const index = allDossiers.findIndex(d => d.id === currentDossierCharge.id);
        if (index !== -1) {
            allDossiers[index] = nouveauDossier;
        }
    } else {
        allDossiers.unshift(nouveauDossier);
    }
    
    localStorage.setItem('DRUH_dossiers', JSON.stringify(allDossiers));

    if (!currentDossierCharge) {
        creerNotification(nouveauDossier.id, nouveauDossier.reference, 'Nouveau dossier créé - En attente de génération de document');
    }

    ajouterEntreeJournal(currentDossierCharge ? 'modification' : 'creation', 
        `${currentDossierCharge ? 'Dossier modifié' : 'Nouveau dossier créé'}: ${nouveauDossier.reference}`, 
        nouveauDossier.id);

    mettreAJourStatistiques();
    mettreAJourNotifications();
    nouveauFormulaire();
    genererFiltresAnnee();

    showToast(`Dossier ${currentDossierCharge ? 'modifié' : 'sauvegardé'} avec succès!`, 'success');
}

function genererLettreWord(dossierId = null) {
    if (!currentUser) {
        showToast('Veuillez vous connecter', 'error');
        return;
    }

    let dossier;
    if (dossierId) {
        dossier = allDossiers.find(d => d.id === dossierId);
    } else {
        const reference = document.getElementById('reference').value;
        if (!reference) {
            showToast('Veuillez d\'abord remplir le formulaire', 'warning');
            return;
        }
        dossier = allDossiers.find(d => d.reference === reference + '/MFB/DGID/CSF-TH/BDOM');
    }

    if (!dossier) {
        showToast('Dossier non trouvé', 'error');
        return;
    }

    genererDocumentWord(dossier);

    dossier.statut_document = 'genere';
    dossier.date_generation = new Date().toISOString();
    localStorage.setItem('DRUH_dossiers', JSON.stringify(allDossiers));

    supprimerNotification(dossier.id);

    ajouterEntreeJournal('generation', `Lettre Word générée pour ${dossier.reference}`, dossier.id);

    showToast(`Lettre Word générée pour ${dossier.reference}`, 'success');
    mettreAJourStatistiques();
    mettreAJourNotifications();
}

function genererDocumentWord(dossier) {
    let qrContent = `Requérant: ${dossier.nom_prenom}\nLot: ${dossier.numero_lot}\nCommune: ${dossier.commune}\nLotissement: ${dossier.lotissement}`.trim();

    if (dossier.observation === 'Une objection' && dossier.motif) {
        qrContent += `\nMotif: ${dossier.motif}`;
    }

    const qrCodeCanvas = document.createElement('canvas');
    QRCode.toCanvas(qrCodeCanvas, qrContent, {
        width: 120,
        margin: 0,
        color: { dark: '#000000', light: '#FFFFFF' }
    }, function(error) {
        if (error) {
            console.error('Erreur génération QR code:', error);
            return;
        }

        const qrCodeDataURL = qrCodeCanvas.toDataURL('image/png');

        const content = `<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <style>
        body { font-family: 'Times New Roman', Times, serif; line-height: 1.4; margin: 40px; font-size: 12pt; }
        .qr-code { float: right; margin-left: 20px; margin-top: 0; text-align: center; }
        .subject { font-weight: bold; margin: 15px 0; clear: both; }
        .reference { margin: 15px 0; }
        .content { margin: 20px 0; text-align: justify; }
        .signature { margin-top: 40px; text-align: left; }
        .entete-document { text-align: center; margin-bottom: 30px; border-bottom: 2px solid #000; padding-bottom: 10px; }
        .entete-document h1 { font-size: 14pt; font-weight: bold; margin: 5px 0; }
        .entete-document h2 { font-size: 12pt; margin: 3px 0; }
        .separateur-doc { margin: 8px auto; width: 80px; height: 1px; background: #000; }
    </style>
</head>
<body>
    <div class="entete-document">
        <h1>REPUBLIQUE DU SENEGAL</h1>
        <h2>Un Peuple – Un But – Une Foi</h2>
        <div class="separateur-doc"></div>
        <h2>-MUCTAT-</h2>
        <h2>Ministère de l'Urbanisme, des Collectivités Territoriales et de l'Aménagement des Territoires</h2>
        <div class="separateur-doc"></div>
        <h2>Division Régionale de l'Urbanisme, du Logement et de<br>L'Hygiène Publique de Thiès</h2>
    </div>

    <div class="qr-code">
        <img src="${qrCodeDataURL}" style="width: 120px; height: 120px;" alt="QR Code">
    </div>

    <div class="subject">
        <strong>OBJET : ${dossier.civilite} ${dossier.nom_prenom}</strong><br>
        - Demande de bail
    </div>

    <div class="reference">
        <strong>RÉF. : ${dossier.reference}</strong><br>
        - <strong>DU ${formaterDateFrancais(dossier.date_reference)}</strong>
    </div>

    <div class="content">
        <p>Monsieur,</p>
        
        <p>Par lettre citée en référence, vous avez bien voulu me transmettre pour avis et observations la demande par laquelle ${dossier.civilite} ${dossier.nom_prenom}, sollicite une concession sur la parcelle de terrain, objet du lot N°${dossier.numero_lot}, sis à ${dossier.lotissement} dans la commune ${dossier.commune}, d'une superficie de ${dossier.superficie}, en vue d'y édifier bâtiment à usage ${dossier.usage}.</p>
        
        ${dossier.observation === 'Une objection' ? 
            `<p>Je vous informe que le dossier soulève une objection de ma part.</p>
             <p>${dossier.motif || 'Les documents ne sont pas conformes.'}</p>` : 
            `<p>Je vous informe que le dossier ne soulève aucune objection de ma part.</p>`
        }
        
        <p>Par conséquent, j'émets un avis <strong>${dossier.avis}</strong> à ladite requête.</p>
    </div>

    <div class="signature">
        <p>//-))</p>
        <p><strong>Monsieur le Chef du Bureau</strong><br>
        <strong>des Domaines de THIES.</strong></p>
    </div>
</body>
</html>`;

        const blob = new Blob([content], { type: 'application/msword' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        
        const nomFichier = `Lettre_${dossier.nom_prenom.replace(/\s+/g, '_')}.doc`;
        a.download = nomFichier;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    });
}

function nouveauFormulaire() {
    document.getElementById('bailForm').reset();
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('date_reference').value = today;
    currentDossierCharge = null;
    document.getElementById('btn_sauvegarder').innerHTML = '<i class="fas fa-save"></i> Sauvegarder & Nouveau';
}

function chargerDossierDansFormulaire(dossierId) {
    const dossier = allDossiers.find(d => d.id === dossierId);
    if (!dossier) {
        showToast('Dossier non trouvé', 'error');
        return;
    }

    const referenceSansSuffixe = dossier.reference.replace('/MFB/DGID/CSF-TH/BDOM', '');

    document.getElementById('reference').value = referenceSansSuffixe;
    document.getElementById('nom_prenom').value = dossier.nom_prenom;
    document.getElementById('civilite').value = dossier.civilite;
    document.getElementById('commune').value = dossier.commune;
    document.getElementById('lotissement').value = dossier.lotissement;
    document.getElementById('numero_lot').value = dossier.numero_lot;
    document.getElementById('superficie').value = dossier.superficie;
    document.getElementById('titre_domaine').value = dossier.titre_domaine;
    document.getElementById('usage').value = dossier.usage;
    document.getElementById('date_reference').value = formaterDatePourInput(dossier.date_reference);
    document.getElementById('observation').value = dossier.observation;
    document.getElementById('motif').value = dossier.motif || '';
    document.getElementById('avis').value = dossier.avis;
    document.getElementById('chemin_scan').value = dossier.chemin_scan || '';

    currentDossierCharge = dossier;
    document.getElementById('btn_sauvegarder').innerHTML = '<i class="fas fa-save"></i> Modifier le Dossier';

    openTab('saisie');
    
    showToast(`Dossier ${dossier.reference} chargé pour modification`, 'success');
}

function supprimerDossier(dossierId) {
    if (currentUser.role !== 'admin') {
        showToast('Action réservée à l\'administrateur', 'error');
        return;
    }

    const dossier = allDossiers.find(d => d.id === dossierId);
    if (!dossier) {
        showToast('Dossier non trouvé', 'error');
        return;
    }

    if (confirm(`Êtes-vous sûr de vouloir supprimer le dossier "${dossier.reference}" ? Cette action est irréversible.`)) {
        allDossiers = allDossiers.filter(d => d.id !== dossierId);
        localStorage.setItem('DRUH_dossiers', JSON.stringify(allDossiers));

        supprimerNotification(dossierId);

        ajouterEntreeJournal('suppression', `Dossier supprimé: ${dossier.reference}`, dossierId);

        chargerHistorique();
        chargerBaseDonnees();
        mettreAJourStatistiques();
        mettreAJourNotifications();
        genererFiltresAnnee();

        showToast('Dossier supprimé avec succès', 'success');
    }
}

// ==================== NOTIFICATIONS ====================
function creerNotification(dossierId, reference, message) {
    const notification = {
        id: Date.now().toString(),
        dossierId: dossierId,
        reference: reference,
        message: message,
        date: new Date().toISOString(),
        lue: false
    };
    
    notifications.unshift(notification);
    localStorage.setItem('DRUH_notifications', JSON.stringify(notifications));
}

function supprimerNotification(dossierId) {
    notifications = notifications.filter(n => n.dossierId !== dossierId);
    localStorage.setItem('DRUH_notifications', JSON.stringify(notifications));
}

function toggleNotifications() {
    const panel = document.getElementById('notificationPanel');
    panel.style.display = panel.style.display === 'none' ? 'block' : 'none';
    
    if (panel.style.display === 'block') {
        chargerNotifications();
    }
}

function chargerNotifications() {
    const container = document.getElementById('notificationList');
    const notificationsEnAttente = notifications.filter(n => !n.lue);
    
    if (notificationsEnAttente.length === 0) {
        container.innerHTML = '<div style="padding: 20px; text-align: center; color: var(--text-secondary);">Aucune notification</div>';
        return;
    }
    
    let html = '';
    notificationsEnAttente.forEach(notification => {
        html += `
            <div style="padding: 12px; border-bottom: 1px solid var(--border-color);">
                <div style="font-weight: 600;">${notification.reference}</div>
                <div style="font-size: 0.85rem; color: var(--text-secondary);">${notification.message}</div>
                <div style="font-size: 0.75rem; color: var(--text-secondary); margin-top: 4px;">
                    ${new Date(notification.date).toLocaleDateString('fr-FR')}
                </div>
                <button onclick="genererLettreWord('${notification.dossierId}')" class="btn btn-success" style="margin-top: 8px; padding: 6px 12px; font-size: 0.75rem;">
                    <i class="fas fa-file-word"></i> Générer Document
                </button>
            </div>
        `;
    });
    
    container.innerHTML = html;
}

function mettreAJourNotifications() {
    const notificationsNonLues = notifications.filter(n => !n.lue).length;
    document.getElementById('notificationCount').textContent = notificationsNonLues;
}

// ==================== STATISTIQUES ====================
function mettreAJourStatistiques() {
    const total = allDossiers.length;
    const favorables = allDossiers.filter(item => item.avis === 'Favorable').length;
    const reserves = allDossiers.filter(item => item.avis === 'Réservé').length;
    const defavorables = allDossiers.filter(item => item.avis === 'Défavorable').length;
    const enAttente = allDossiers.filter(item => item.statut_document === 'en_attente').length;

    document.getElementById('statTotal').textContent = total;
    document.getElementById('statFavorables').textContent = favorables;
    document.getElementById('statReserves').textContent = reserves;
    document.getElementById('statDefavorables').textContent = defavorables;
    document.getElementById('statEnAttente').textContent = enAttente;
}

// ==================== CHARGEMENT DES DONNÉES ====================
function chargerHistorique() {
    const tbody = document.getElementById('historiqueTable');
    tbody.innerHTML = '';

    let dossiersAffiches = allDossiers;

    if (currentYearFilter !== 'all') {
        dossiersAffiches = allDossiers.filter(dossier => {
            const anneeDossier = new Date(dossier.date_creation).getFullYear();
            return anneeDossier.toString() === currentYearFilter;
        });
    }

    if (dossiersAffiches.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" style="text-align: center; padding: 40px; color: var(--text-secondary);">Aucun dossier trouvé</td></tr>';
        return;
    }

    dossiersAffiches.slice(0, 50).forEach(dossier => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${dossier.reference}</td>
            <td>${dossier.nom_prenom}</td>
            <td>${dossier.commune}</td>
            <td>${dossier.lotissement}</td>
            <td>${formaterDateFrancais(dossier.date_creation)}</td>
            <td><span class="badge ${getBadgeClass(dossier.avis)}">${dossier.avis}</span></td>
            <td>
                <button onclick="chargerDossierDansFormulaire('${dossier.id}')" class="btn-icon" style="width: 34px; height: 34px;" title="Modifier">
                    <i class="fas fa-edit"></i>
                </button>
                <button onclick="genererLettreWord('${dossier.id}')" class="btn-icon" style="width: 34px; height: 34px;" title="Générer Word">
                    <i class="fas fa-file-word"></i>
                </button>
                ${dossier.chemin_scan ? `
                <button onclick="ouvrirScan('${dossier.id}')" class="btn-icon" style="width: 34px; height: 34px;" title="Ouvrir Scan">
                    <i class="fas fa-folder-open"></i>
                </button>
                ` : ''}
                ${currentUser.role === 'admin' ? `
                <button onclick="supprimerDossier('${dossier.id}')" class="btn-icon" style="width: 34px; height: 34px; background: var(--error-color); color: white;" title="Supprimer">
                    <i class="fas fa-trash"></i>
                </button>
                ` : ''}
            </td>
        `;
        tbody.appendChild(row);
    });
}

function chargerBaseDonnees() {
    const tbody = document.getElementById('databaseTable');
    tbody.innerHTML = '';

    if (allDossiers.length === 0) {
        tbody.innerHTML = '<tr><td colspan="9" style="text-align: center; padding: 40px; color: var(--text-secondary);">Aucune donnée disponible</td></tr>';
        return;
    }

    allDossiers.forEach(dossier => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${dossier.id.substring(0, 8)}</td>
            <td>${dossier.reference}</td>
            <td>${dossier.nom_prenom}</td>
            <td>${dossier.commune}</td>
            <td>${dossier.lotissement}</td>
            <td>${dossier.superficie}</td>
            <td><span class="badge ${getBadgeClass(dossier.avis)}">${dossier.avis}</span></td>
            <td>${formaterDateFrancais(dossier.date_creation)}</td>
            <td>
                <button onclick="chargerDossierDansFormulaire('${dossier.id}')" class="btn-icon" style="width: 34px; height: 34px;">
                    <i class="fas fa-edit"></i>
                </button>
                ${currentUser.role === 'admin' ? `
                <button onclick="supprimerDossier('${dossier.id}')" class="btn-icon" style="width: 34px; height: 34px; background: var(--error-color); color: white;">
                    <i class="fas fa-trash"></i>
                </button>
                ` : ''}
            </td>
        `;
        tbody.appendChild(row);
    });
}

function getBadgeClass(avis) {
    switch (avis) {
        case 'Favorable':
            return 'badge-success';
        case 'Réservé':
            return 'badge-warning';
        case 'Défavorable':
            return 'badge-error';
        default:
            return 'badge-secondary';
    }
}

// ==================== INITIALISATION DE L'APPLICATION ====================
initialiserDonnees();
const sessionStorage = localStorage.getItem('DRUH_session');
if (sessionStorage) {
    currentUser = JSON.parse(sessionStorage);
    document.getElementById('authScreen').style.display = 'none';
    document.getElementById('appScreen').style.display = 'block';
    showApp();
}
