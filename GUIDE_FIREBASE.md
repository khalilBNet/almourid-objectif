# 🔥 Guide de Configuration Firebase

Ce guide vous explique comment configurer Firebase pour synchroniser vos données en temps réel.

## 📋 Étapes de Configuration

### 1. Créer un projet Firebase

1. Allez sur [Firebase Console](https://console.firebase.google.com/)
2. Cliquez sur **"Ajouter un projet"**
3. Nommez votre projet (ex: "almourid-objectif")
4. Désactivez Google Analytics (optionnel)
5. Cliquez sur **"Créer le projet"**

### 2. Configurer Realtime Database

1. Dans votre projet Firebase, allez dans **"Build" > "Realtime Database"**
2. Cliquez sur **"Créer une base de données"**
3. Choisissez une région proche (ex: europe-west1)
4. Commencez en **mode test** (règles publiques temporaires)

### 3. Obtenir la configuration

1. Allez dans **"Paramètres du projet"** (icône d'engrenage)
2. Descendez jusqu'à **"Vos applications"**
3. Cliquez sur l'icône **Web** `</>`
4. Nommez votre app (ex: "almourid-web")
5. Copiez l'objet `firebaseConfig`

### 4. Modifier le code

Remplacez dans `index.html` la configuration actuelle :

```html
<!-- Remplacez cette section -->
<script type="module">
    import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js';
    import { getDatabase, ref, push, onValue, set, remove } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js';
    
    // REMPLACEZ PAR VOTRE VRAIE CONFIGURATION
    const firebaseConfig = {
        apiKey: "VOTRE_API_KEY",
        authDomain: "VOTRE_PROJECT_ID.firebaseapp.com",
        databaseURL: "https://VOTRE_PROJECT_ID-default-rtdb.europe-west1.firebasedatabase.app/",
        projectId: "VOTRE_PROJECT_ID",
        storageBucket: "VOTRE_PROJECT_ID.appspot.com",
        messagingSenderId: "VOTRE_SENDER_ID",
        appId: "VOTRE_APP_ID"
    };
    
    window.firebaseApp = initializeApp(firebaseConfig);
    window.database = getDatabase(window.firebaseApp);
    window.firebaseUtils = { ref, push, onValue, set, remove };
</script>
```

### 5. Configurer les règles de sécurité

Dans **Realtime Database > Règles**, remplacez par :

```json
{
  "rules": {
    "groups": {
      "$groupId": {
        ".read": true,
        ".write": true,
        ".validate": "newData.hasChildren(['goal', 'contributions', 'lastUpdate'])"
      }
    }
  }
}
```

## 🚀 Test de Fonctionnement

1. Ouvrez votre site dans le navigateur
2. Créez un nouveau groupe
3. Notez le code de groupe généré
4. Ouvrez une nouvelle fenêtre/onglet
5. Rejoignez le groupe avec le code
6. Ajoutez une contribution dans une fenêtre
7. Vérifiez qu'elle apparaît instantanément dans l'autre !

## 📊 Surveillance

- **Firebase Console > Realtime Database** : Voyez vos données en temps réel
- **Utilisation** : Surveillez votre quota gratuit
- **Règles** : Ajustez la sécurité selon vos besoins

## 🔒 Sécurité (Production)

Pour un usage en production, modifiez les règles :

```json
{
  "rules": {
    "groups": {
      "$groupId": {
        ".read": true,
        ".write": "auth != null",
        ".validate": "newData.hasChildren(['goal', 'contributions', 'lastUpdate'])",
        "contributions": {
          "$contributionId": {
            ".validate": "newData.hasChildren(['id', 'name', 'amount', 'timestamp'])"
          }
        }
      }
    }
  }
}
```

## 💡 Conseils

- **Codes de groupe** : 6 caractères alphanumériques (36^6 = 2 milliards de combinaisons)
- **Sauvegarde locale** : Les données restent accessibles même hors ligne
- **Reconnexion automatique** : Firebase gère la reconnexion automatiquement
- **Limitations gratuites** : 1GB stockage + 10GB transfert/mois (très suffisant)

## 🆘 Dépannage

### Erreur "Permission denied"
- Vérifiez vos règles de sécurité
- Assurez-vous que `.read` et `.write` sont à `true`

### "Firebase not defined"
- Vérifiez que les scripts Firebase se chargent correctement
- Contrôlez la configuration dans la console du navigateur

### Données non synchronisées
- Vérifiez votre connexion internet
- Regardez la console Firebase pour les erreurs
- Testez avec un code de groupe différent

---

**🎯 Une fois configuré, vos amis verront les contributions en temps réel ! 🎉**
