# 🔄 Salesforce ERP Integration — MuleSoft + LWC Monitor

![MuleSoft](https://img.shields.io/badge/MuleSoft-Anypoint_Studio-00A1DF?style=flat&logo=mulesoft)
![Salesforce](https://img.shields.io/badge/Salesforce-LWC-00A1E0?style=flat&logo=salesforce)
![DataWeave](https://img.shields.io/badge/DataWeave-2.0-blueviolet)
![REST](https://img.shields.io/badge/REST-API-orange)

---

## 🇬🇧 English

### Overview

A bidirectional integration between Salesforce and a simulated ERP system, orchestrated by MuleSoft Anypoint Studio. When a sales rep closes an Opportunity in Salesforce, MuleSoft automatically creates an order in the ERP and tracks its shipping status in real time. A custom LWC dashboard displays the full pipeline — Opportunities and ERP Orders — with color-coded status badges and interactive filters.

### How it works

```
Opportunity Closed Won in Salesforce
        ↓
Platform Event (OpportunityClosedWon__e) published via Flow
        ↓
MuleSoft receives the event → queries Opportunity data via SOQL
        ↓
REST call to simulated ERP (POST /orders)
        ↓
ERP confirms → MuleSoft creates ERP_Order__c in Salesforce (Status: "En préparation")
        ↓
ERP ships → POST /erp/orders/status → MuleSoft updates ERP_Order__c (Status: "Expédié")
        ↓
ERP delivers → POST /erp/orders/status → MuleSoft updates ERP_Order__c (Status: "Livré")
```

### Features

- ⚡ **Real-time trigger** via Salesforce Platform Events
- 🔄 **Bidirectional sync** — Salesforce ↔ MuleSoft ↔ ERP
- 🧮 **DataWeave 2.0** transformation (quantity × unit price calculation)
- 📦 **ERP_Order__c** custom object with full shipping lifecycle
- 🛡️ **Error handling** with on-error-continue handlers
- 🖥️ **LWC Monitor** — two-column dashboard with color-coded badges
- 🔍 **Interactive filter** — click an Opportunity to filter its ERP Orders
- 🔁 **Status dropdown** — update Opportunity stage and shipping status directly from the UI

### Tech Stack

| Layer | Technology |
|---|---|
| Integration Platform | MuleSoft Anypoint Studio 7.25 |
| Event Trigger | Salesforce Platform Events |
| Salesforce Automation | Record-Triggered Flow |
| Data Query | SOQL via Salesforce Connector |
| ERP Simulation | MuleSoft HTTP Listener (REST endpoints) |
| Transformation | DataWeave 2.0 |
| Frontend | Lightning Web Component (LWC) |
| Backend | Apex (`@AuraEnabled`, `@wire`) |
| Error Handling | on-error-continue (ANY) |

### ERP Simulated Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/orders` | Returns mock orders |
| POST | `/orders` | Creates a new order |
| PUT | `/orders/{id}` | Updates an order |
| POST | `/erp/orders/status` | Updates shipping status |

### Shipping Status Lifecycle

| Status | Color | Trigger |
|---|---|---|
| En préparation | 🟡 Yellow | Order created in ERP |
| Expédié | 🟠 Orange | ERP ships the order |
| Livré | 🟢 Green | ERP confirms delivery |

### Installation

1. **Clone the repo**
```bash
git clone https://github.com/YOUR_USERNAME/sf-erp-integration-mulesoft.git
```

2. **Open in Anypoint Studio**
   - File → Import → Anypoint Studio Project from File System

3. **Configure credentials** in `src/main/resources/config.yaml` :
```yaml
salesforce:
  username: "your.email@yoursandbox.com"
  password: "yourpassword"
  token: "yoursecuritytoken"
```

4. **Salesforce setup**
   - Create Platform Event `OpportunityClosedWon__e` with fields: `OpportunityId__c`, `AccountName__c`, `Amount__c`, `ProductName__c`, `Quantity__c`
   - Create Record-Triggered Flow on Opportunity (on update to Closed Won)
   - Create custom object `ERP_Order__c` with fields: `ERP_Order_Id__c`, `Shipping_Status__c`, `Product__c`, `Quantity__c`, `Total_Amount__c`, `Opportunity__c`
   - Add custom field `ERP_Order_Id__c` on Opportunity
   - Deploy Apex class `ERPIntegrationController`
   - Deploy LWC `erpIntegrationMonitor` on Account page

5. **Run the application**
   - Right-click project → Run As → Mule Application (Java 17)
   - Close an Opportunity in Salesforce → watch MuleSoft logs

6. **Simulate ERP status updates via Postman**
```json
POST http://localhost:8082/erp/orders/status
{
    "orderId": "ORD-xxx",
    "shippingStatus": "Expédié"
}
```

### Screenshots

![MuleSoft Flow Canvas](screenshots/screenshot01.png)
![Opportunity Closed Won triggering ERP](screenshots/screenshot02.png)
![LWC ERP Integration Monitor](screenshots/screenshot03.png)
![ERP Order status updated in Salesforce](screenshots/screenshot04.png)

---

## 🇫🇷 Français

### Présentation

Une intégration bidirectionnelle entre Salesforce et un ERP simulé, orchestrée par MuleSoft Anypoint Studio. Quand un commercial ferme une Opportunity dans Salesforce, MuleSoft crée automatiquement une commande dans l'ERP et suit son statut d'expédition en temps réel. Un dashboard LWC custom affiche le pipeline complet — Opportunities et ERP Orders — avec des badges de statut colorés et un filtre interactif.

### Comment ça fonctionne

```
Opportunity Closed Won dans Salesforce
        ↓
Platform Event (OpportunityClosedWon__e) publié via Flow
        ↓
MuleSoft reçoit l'événement → requête SOQL sur l'Opportunity
        ↓
Appel REST vers l'ERP simulé (POST /orders)
        ↓
L'ERP confirme → MuleSoft crée ERP_Order__c dans Salesforce (Statut: "En préparation")
        ↓
L'ERP expédie → POST /erp/orders/status → MuleSoft met à jour (Statut: "Expédié")
        ↓
L'ERP livre → POST /erp/orders/status → MuleSoft met à jour (Statut: "Livré")
```

### Fonctionnalités

- ⚡ **Déclenchement en temps réel** via Salesforce Platform Events
- 🔄 **Sync bidirectionnelle** — Salesforce ↔ MuleSoft ↔ ERP
- 🧮 **Transformation DataWeave 2.0** (calcul quantité × prix unitaire)
- 📦 **Objet custom ERP_Order__c** avec cycle de vie complet
- 🛡️ **Gestion d'erreurs** avec handlers on-error-continue
- 🖥️ **LWC Monitor** — dashboard deux colonnes avec badges colorés
- 🔍 **Filtre interactif** — clic sur une Opportunity pour filtrer ses ERP Orders
- 🔁 **Dropdown statut** — mise à jour du stage Opportunity et du statut d'expédition depuis l'UI

### Stack technique

| Couche | Technologie |
|---|---|
| Plateforme d'intégration | MuleSoft Anypoint Studio 7.25 |
| Déclencheur | Salesforce Platform Events |
| Automatisation Salesforce | Record-Triggered Flow |
| Requête données | SOQL via Salesforce Connector |
| Simulation ERP | MuleSoft HTTP Listener (endpoints REST) |
| Transformation | DataWeave 2.0 |
| Frontend | Lightning Web Component (LWC) |
| Backend | Apex (`@AuraEnabled`, `@wire`) |
| Gestion d'erreurs | on-error-continue (ANY) |

### Endpoints ERP simulés

| Méthode | Endpoint | Description |
|---|---|---|
| GET | `/orders` | Retourne les commandes fictives |
| POST | `/orders` | Crée une nouvelle commande |
| PUT | `/orders/{id}` | Met à jour une commande |
| POST | `/erp/orders/status` | Met à jour le statut d'expédition |

### Cycle de vie du statut

| Statut | Couleur | Déclencheur |
|---|---|---|
| En préparation | 🟡 Jaune | Commande créée dans l'ERP |
| Expédié | 🟠 Orange | L'ERP expédie la commande |
| Livré | 🟢 Vert | L'ERP confirme la livraison |

### Installation

1. **Cloner le repo**
```bash
git clone https://github.com/TON_USERNAME/sf-erp-integration-mulesoft.git
```

2. **Ouvrir dans Anypoint Studio**
   - File → Import → Anypoint Studio Project from File System

3. **Configurer les credentials** dans `src/main/resources/config.yaml` :
```yaml
salesforce:
  username: "ton.email@tasandbox.com"
  password: "tonmotdepasse"
  token: "tonsecuritytoken"
```

4. **Configuration Salesforce**
   - Créer le Platform Event `OpportunityClosedWon__e` avec les champs : `OpportunityId__c`, `AccountName__c`, `Amount__c`, `ProductName__c`, `Quantity__c`
   - Créer un Record-Triggered Flow sur Opportunity (mise à jour vers Closed Won)
   - Créer l'objet custom `ERP_Order__c` avec les champs : `ERP_Order_Id__c`, `Shipping_Status__c`, `Product__c`, `Quantity__c`, `Total_Amount__c`, `Opportunity__c`
   - Ajouter le champ custom `ERP_Order_Id__c` sur Opportunity
   - Déployer la classe Apex `ERPIntegrationController`
   - Déployer le LWC `erpIntegrationMonitor` sur la page Account

5. **Lancer l'application**
   - Clic droit → Run As → Mule Application (Java 17)
   - Fermer une Opportunity dans Salesforce → observer les logs MuleSoft

6. **Simuler les mises à jour ERP via Postman**
```json
POST http://localhost:8082/erp/orders/status
{
    "orderId": "ORD-xxx",
    "shippingStatus": "Expédié"
}
```

### Screenshots

![Canvas MuleSoft Flow1](screenshots/screenshot01.png)
![Canvas MuleSoft Flow2](screenshots/screenshot02.png)
![Opportunity Closed Won déclenchant l'ERP](screenshots/screenshot03.png)
![LWC ERP Integration Monitor](screenshots/screenshot04.png)
![Statut ERP Order mis à jour dans Salesforce](screenshots/screenshot05.png)

---

## Author

**Karim** — Salesforce Developer  