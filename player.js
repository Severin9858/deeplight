// ============================================
// GLOBAL RADIO PLAYER FOR LIGHT RADIO 93.9 FM
// ============================================
// Ce fichier gère le lecteur audio global qui persiste
// sur toutes les pages du site
// ============================================

// Configuration
const CONFIG = {
    audioUrl: 'https://play.radioking.io/adjafi-fm',
    stationName: 'Light Radio 93.9 FM',
    stationLogo: 'images/logoradio.jpg',
    whatsappNumber: '+22893790101',
    colors: {
        primary: '#1B1464',
        accent: '#FFA500',
        playing: '#ff4444',
        paused: '#666666'
    }
};

// État global du lecteur
const RadioPlayer = {
    isPlaying: false,
    audioElement: null,
    animationInterval: null,
    
    // Initialisation
    init: function() {
        this.createAudioElement();
        this.createPlayerUI();
        this.loadSavedState();
        this.setupEventListeners();
        this.updateUI();
        
        console.log('Radio Player initialisé');
    },
    
    // Créer l'élément audio
    createAudioElement: function() {
        this.audioElement = document.createElement('audio');
        this.audioElement.id = 'globalRadioPlayer';
        this.audioElement.src = CONFIG.audioUrl;
        this.audioElement.preload = 'auto';
        this.audioElement.crossOrigin = 'anonymous';
        this.audioElement.style.display = 'none';
        
        // Ajouter au body
        document.body.appendChild(this.audioElement);
        
        // Gestionnaires d'événements audio
        this.audioElement.addEventListener('error', (e) => {
            console.error('Erreur audio:', e);
            this.handlePlaybackError();
        });
        
        this.audioElement.addEventListener('ended', () => {
            console.log('Audio terminé');
            this.isPlaying = false;
            this.updateUI();
        });
    },
    
    // Créer l'interface utilisateur du player
    createPlayerUI: function() {
        // Vérifier si le player existe déjà
        if (document.getElementById('globalPlayerUI')) {
            return;
        }
        
        const playerHTML = `
            <div class="footer-player" id="globalPlayerUI">
                <div class="player-info">
                    <img src="${CONFIG.stationLogo}" alt="${CONFIG.stationName}">
                    <div>
                        <div class="station-name">${CONFIG.stationName}</div>
                        <div class="player-status">
                            <span id="playerStatusText">⏸️ Arrêté</span>
                            <div class="player-bars">
                                <div class="player-bar" id="playerBar1"></div>
                                <div class="player-bar" id="playerBar2"></div>
                                <div class="player-bar" id="playerBar3"></div>
                            </div>
                        </div>
                    </div>
                </div>
                
                <div class="player-controls">
                    <button class="player-btn" id="playerControlBtn">
                        <span id="playerBtnIcon">▶️</span>
                        <span id="playerBtnText">Lecture</span>
                    </button>
                </div>
            </div>
        `;
        
        // Ajouter le player au body
        document.body.insertAdjacentHTML('beforeend', playerHTML);
        
        // Ajouter le style CSS si nécessaire
        this.addPlayerStyles();
        
        // Ajuster le padding du body
        document.body.style.paddingBottom = '70px';
        
        // Ajuster le bouton WhatsApp
        const whatsappBtn = document.querySelector('.whatsapp');
        if (whatsappBtn) {
            whatsappBtn.style.bottom = '80px';
        }
    },
    
    // Ajouter les styles CSS
    addPlayerStyles: function() {
        if (document.getElementById('playerStyles')) {
            return;
        }
        
        const styles = `
            <style id="playerStyles">
                .footer-player {
                    position: fixed;
                    bottom: 0;
                    left: 0;
                    right: 0;
                    background: rgba(27, 20, 100, 0.95);
                    color: white;
                    padding: 10px 20px;
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    box-shadow: 0 -2px 10px rgba(0,0,0,0.3);
                    z-index: 1000;
                    backdrop-filter: blur(10px);
                    transition: transform 0.3s ease;
                }
                
                .player-info {
                    display: flex;
                    align-items: center;
                    gap: 15px;
                }
                
                .player-info img {
                    width: 50px;
                    height: 50px;
                    border-radius: 8px;
                    object-fit: cover;
                }
                
                .station-name {
                    font-weight: bold;
                    font-size: 14px;
                }
                
                .player-controls {
                    display: flex;
                    align-items: center;
                    gap: 15px;
                }
                
                .player-btn {
                    background: ${CONFIG.colors.accent};
                    color: white;
                    border: none;
                    padding: 8px 20px;
                    border-radius: 25px;
                    cursor: pointer;
                    font-weight: bold;
                    display: flex;
                    align-items: center;
                    gap: 8px;
                    transition: all 0.3s ease;
                    font-size: 14px;
                }
                
                .player-btn:hover {
                    background: #ff8c00;
                    transform: scale(1.05);
                }
                
                .player-btn:active {
                    transform: scale(0.95);
                }
                
                .player-status {
                    display: flex;
                    align-items: center;
                    gap: 10px;
                    font-size: 12px;
                    margin-top: 3px;
                }
                
                .player-bars {
                    display: flex;
                    align-items: center;
                    gap: 3px;
                    height: 20px;
                    margin-left: 10px;
                }
                
                .player-bar {
                    width: 4px;
                    background: ${CONFIG.colors.accent};
                    border-radius: 2px;
                    transition: height 0.2s ease;
                }
                
                /* Animation pour le statut "En direct" */
                @keyframes pulse {
                    0% { opacity: 1; }
                    50% { opacity: 0.6; }
                    100% { opacity: 1; }
                }
                
                .status-live {
                    animation: pulse 2s infinite;
                    color: #ff0000 !important;
                }
                
                /* Pour les pages avec déjà un player intégré */
                .radio-card .bars {
                    display: flex;
                    align-items: flex-end;
                    justify-content: center;
                    gap: 3px;
                    height: 40px;
                    margin-top: 10px;
                }
                
                .radio-card .bar {
                    width: 6px;
                    background: ${CONFIG.colors.accent};
                    border-radius: 3px;
                    transition: height 0.2s ease;
                }
            </style>
        `;
        
        document.head.insertAdjacentHTML('beforeend', styles);
    },
    
    // Charger l'état sauvegardé
    loadSavedState: function() {
        const savedState = localStorage.getItem('lightRadioPlaying');
        const savedVolume = localStorage.getItem('lightRadioVolume');
        
        if (savedState === 'true') {
            this.isPlaying = true;
            this.startPlayback();
        }
        
        if (savedVolume) {
            this.audioElement.volume = parseFloat(savedVolume);
        } else {
            this.audioElement.volume = 0.7; // Volume par défaut
        }
    },
    
    // Configurer les événements
    setupEventListeners: function() {
        // Bouton de contrôle principal
        const controlBtn = document.getElementById('playerControlBtn');
        if (controlBtn) {
            controlBtn.addEventListener('click', () => this.togglePlayback());
        }
        
        // Boutons de contrôle sur les pages
        document.addEventListener('click', (e) => {
            // Détecter les boutons de lecture dans la page
            if (e.target.matches('#mainBtn, #btn, .play-btn, [class*="play"], [class*="lecture"]')) {
                if (e.target.id !== 'playerControlBtn') {
                    this.togglePlayback();
                }
            }
        });
        
        // Gestion du changement d'onglet
        document.addEventListener('visibilitychange', () => {
            if (!document.hidden && this.isPlaying) {
                // Rejouer si nécessaire quand on revient sur l'onglet
                this.audioElement.play().catch(e => {
                    console.log('Problème de reprise:', e);
                });
            }
        });
        
        // Sauvegarder l'état avant de quitter
        window.addEventListener('beforeunload', () => {
            localStorage.setItem('lightRadioPlaying', this.isPlaying);
            localStorage.setItem('lightRadioVolume', this.audioElement.volume);
        });
        
        // Gestion des erreurs réseau
        window.addEventListener('offline', () => {
            if (this.isPlaying) {
                this.showNotification('Connexion perdue. La radio s\'arrête.', 'error');
                this.stopPlayback();
            }
        });
        
        window.addEventListener('online', () => {
            this.showNotification('Connexion rétablie.', 'success');
        });
    },
    
    // Basculer lecture/pause
    togglePlayback: function() {
        if (this.isPlaying) {
            this.stopPlayback();
        } else {
            this.startPlayback();
        }
    },
    
    // Démarrer la lecture
    startPlayback: function() {
        this.audioElement.play().then(() => {
            this.isPlaying = true;
            this.updateUI();
            this.startAnimation();
            this.showNotification('Radio démarrée', 'success');
            
            // Mettre à jour les boutons de la page
            this.updatePageControls();
            
        }).catch(error => {
            console.error('Erreur de lecture:', error);
            this.handlePlaybackError();
        });
    },
    
    // Arrêter la lecture
    stopPlayback: function() {
        this.audioElement.pause();
        this.isPlaying = false;
        this.updateUI();
        this.stopAnimation();
        
        // Mettre à jour les boutons de la page
        this.updatePageControls();
    },
    
    // Gérer les erreurs de lecture
    handlePlaybackError: function() {
        this.isPlaying = false;
        this.updateUI();
        this.stopAnimation();
        
        this.showNotification(
            'Impossible de se connecter à la radio. Vérifiez votre connexion internet.',
            'error'
        );
    },
    
    // Mettre à jour l'interface utilisateur
    updateUI: function() {
        const statusText = document.getElementById('playerStatusText');
        const btnIcon = document.getElementById('playerBtnIcon');
        const btnText = document.getElementById('playerBtnText');
        const controlBtn = document.getElementById('playerControlBtn');
        
        if (this.isPlaying) {
            // État "En lecture"
            if (statusText) {
                statusText.textContent = '🔴 En direct';
                statusText.classList.add('status-live');
                statusText.style.color = CONFIG.colors.playing;
            }
            
            if (btnIcon) btnIcon.textContent = '⏸️';
            if (btnText) btnText.textContent = 'Pause';
            if (controlBtn) {
                controlBtn.style.background = CONFIG.colors.playing;
            }
            
        } else {
            // État "Arrêté/En pause"
            if (statusText) {
                statusText.textContent = '⏸️ En pause';
                statusText.classList.remove('status-live');
                statusText.style.color = CONFIG.colors.paused;
            }
            
            if (btnIcon) btnIcon.textContent = '▶️';
            if (btnText) btnText.textContent = 'Lecture';
            if (controlBtn) {
                controlBtn.style.background = CONFIG.colors.accent;
            }
        }
    },
    
    // Mettre à jour les contrôles dans la page
    updatePageControls: function() {
        // Mettre à jour les boutons de lecture principaux
        const mainBtns = document.querySelectorAll('#mainBtn, #btn, .play-btn');
        mainBtns.forEach(btn => {
            if (this.isPlaying) {
                btn.textContent = '⏸️ Pause';
                btn.style.backgroundColor = CONFIG.colors.playing;
            } else {
                btn.textContent = '▶️ Lecture';
                btn.style.backgroundColor = '';
            }
        });
        
        // Mettre à jour les statuts dans la page
        const statusElements = document.querySelectorAll('#status, .status-text');
        statusElements.forEach(el => {
            if (this.isPlaying) {
                el.textContent = '🔴 En direct';
                el.style.color = CONFIG.colors.playing;
            } else {
                el.textContent = '⏸️ En pause';
                el.style.color = CONFIG.colors.paused;
            }
        });
        
        // Synchroniser les animations des barres
        if (this.isPlaying) {
            this.startAnimation();
        } else {
            this.stopAnimation();
        }
    },
    
    // Démarrer l'animation des barres
    startAnimation: function() {
        this.stopAnimation(); // Arrêter toute animation existante
        
        this.animationInterval = setInterval(() => {
            // Animer les barres du footer player
            for (let i = 1; i <= 3; i++) {
                const bar = document.getElementById(`playerBar${i}`);
                if (bar) {
                    const height = Math.floor(Math.random() * 60) + 20;
                    bar.style.height = `${height}%`;
                }
            }
            
            // Animer les barres dans la page
            const pageBars = document.querySelectorAll('.bar');
            pageBars.forEach(bar => {
                const height = Math.floor(Math.random() * 60) + 20;
                bar.style.height = `${height}%`;
            });
        }, 200);
    },
    
    // Arrêter l'animation des barres
    stopAnimation: function() {
        if (this.animationInterval) {
            clearInterval(this.animationInterval);
            this.animationInterval = null;
        }
        
        // Réinitialiser les barres du footer player
        for (let i = 1; i <= 3; i++) {
            const bar = document.getElementById(`playerBar${i}`);
            if (bar) {
                bar.style.height = '20%';
            }
        }
        
        // Réinitialiser les barres dans la page
        const pageBars = document.querySelectorAll('.bar');
        pageBars.forEach(bar => {
            bar.style.height = '20%';
        });
    },
    
    // Afficher une notification
    showNotification: function(message, type = 'info') {
        // Créer la notification
        const notification = document.createElement('div');
        notification.className = `player-notification ${type}`;
        notification.textContent = message;
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 15px 20px;
            background: ${type === 'error' ? '#ff4444' : type === 'success' ? '#4CAF50' : '#2196F3'};
            color: white;
            border-radius: 8px;
            z-index: 2000;
            box-shadow: 0 4px 12px rgba(0,0,0,0.15);
            animation: slideIn 0.3s ease;
        `;
        
        // Ajouter l'animation
        const animationStyle = document.createElement('style');
        animationStyle.textContent = `
            @keyframes slideIn {
                from { transform: translateX(100%); opacity: 0; }
                to { transform: translateX(0); opacity: 1; }
            }
            
            @keyframes slideOut {
                from { transform: translateX(0); opacity: 1; }
                to { transform: translateX(100%); opacity: 0; }
            }
        `;
        document.head.appendChild(animationStyle);
        
        document.body.appendChild(notification);
        
        // Supprimer après 3 secondes
        setTimeout(() => {
            notification.style.animation = 'slideOut 0.3s ease';
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
                if (animationStyle.parentNode) {
                    animationStyle.parentNode.removeChild(animationStyle);
                }
            }, 300);
        }, 3000);
    },
    
    // Fonctions publiques
    play: function() {
        this.startPlayback();
    },
    
    pause: function() {
        this.stopPlayback();
    },
    
    setVolume: function(volume) {
        if (volume >= 0 && volume <= 1) {
            this.audioElement.volume = volume;
            localStorage.setItem('lightRadioVolume', volume);
        }
    },
    
    getVolume: function() {
        return this.audioElement.volume;
    },
    
    isPlayingNow: function() {
        return this.isPlaying;
    }
};

// Initialiser le player quand la page est chargée
document.addEventListener('DOMContentLoaded', function() {
    RadioPlayer.init();
});

// Exposer le player globalement
window.LightRadioPlayer = RadioPlayer;

// ============================================
// UTILISATION:
// ============================================
// Pour contrôler le player depuis d'autres scripts:
// 
// window.LightRadioPlayer.play()     - Démarrer la radio
// window.LightRadioPlayer.pause()    - Arrêter la radio
// window.LightRadioPlayer.togglePlayback() - Basculer
// window.LightRadioPlayer.setVolume(0.5) - Régler le volume
// window.LightRadioPlayer.getVolume() - Obtenir le volume
// window.LightRadioPlayer.isPlayingNow() - Vérifier l'état
// ============================================