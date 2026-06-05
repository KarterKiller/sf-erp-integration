import { LightningElement, api, track, wire } from 'lwc';
import { ShowToastEvent } from 'lightning/platformShowToastEvent';
import { refreshApex } from '@salesforce/apex';
import getOpportunities from '@salesforce/apex/ERPIntegrationController.getOpportunities';
import getERPOrders from '@salesforce/apex/ERPIntegrationController.getERPOrders';
import updateOpportunityStage from '@salesforce/apex/ERPIntegrationController.updateOpportunityStage';
import updateShippingStatus from '@salesforce/apex/ERPIntegrationController.updateShippingStatus';

export default class ErpIntegrationMonitor extends LightningElement {
    @api recordId;
    @track opportunities = [];
    @track erpOrders = [];
    @track isLoading = false;
    @track errorMessage = '';
    @track successMessage = '';
    @track selectedOppId = null;

    wiredOppsResult;
    wiredOrdersResult;

    @wire(getOpportunities, { accountId: '$recordId' })
    wiredOpps(result) {
        this.wiredOppsResult = result;
        if (result.data) {
            this.opportunities = result.data.map(opp => ({
                ...opp,
                formattedAmount: opp.Amount ? opp.Amount.toLocaleString('fr-FR') + ' €' : 'N/A',
                stageClass: this.getStageClass(opp.StageName),
                cardClass: opp.Id === this.selectedOppId ? 'opp-card selected' : 'opp-card',
                isSelected: opp.Id === this.selectedOppId
            }));
        } else if (result.error) {
            this.errorMessage = result.error.body?.message;
        }
    }

    @wire(getERPOrders, { accountId: '$recordId' })
    wiredOrders(result) {
        this.wiredOrdersResult = result;
        if (result.data) {
            this.erpOrders = result.data.map(order => ({
                ...order,
                formattedTotal: order.Total_Amount__c ? order.Total_Amount__c.toLocaleString('fr-FR') + ' €' : 'N/A',
                statusClass: this.getStatusClass(order.Shipping_Status__c)
            }));
        } else if (result.error) {
            this.errorMessage = result.error.body?.message;
        }
    }

    get filteredERPOrders() {
        if (!this.selectedOppId) return this.erpOrders;
        return this.erpOrders.filter(order => order.Opportunity__c === this.selectedOppId);
    }

    get noOpportunities() {
        return !this.opportunities || this.opportunities.length === 0;
    }

    get noERPOrders() {
        return !this.filteredERPOrders || this.filteredERPOrders.length === 0;
    }

    get isFiltered() {
        return this.selectedOppId !== null;
    }

    getStageClass(stage) {
        if (stage === 'Closed Won') return 'badge badge-green';
        if (stage === 'Closed Lost') return 'badge badge-red';
        return 'badge badge-blue';
    }

    getStatusClass(status) {
        if (status === 'Livré') return 'badge badge-green';
        if (status === 'Expédié') return 'badge badge-orange';
        if (status === 'En préparation') return 'badge badge-yellow';
        return 'badge badge-grey';
    }

    handleOppSelect(event) {
        const id = event.currentTarget.dataset.id;
        this.selectedOppId = this.selectedOppId === id ? null : id;
        this.opportunities = this.opportunities.map(opp => ({
            ...opp,
            cardClass: opp.Id === this.selectedOppId ? 'opp-card selected' : 'opp-card',
            isSelected: opp.Id === this.selectedOppId
        }));
    }

    clearFilter() {
        this.selectedOppId = null;
        this.opportunities = this.opportunities.map(opp => ({
            ...opp,
            cardClass: 'opp-card',
            isSelected: false
        }));
    }

    stopPropagation(event) {
        event.stopPropagation();
    }


    get filteredERPOrders() {
    if (!this.selectedOppId) return this.erpOrders;
    return this.erpOrders.filter(order => 
        order.Opportunity__c && 
        order.Opportunity__c.substring(0, 15) === this.selectedOppId.substring(0, 15)
    );
    }

    handleStageChange(event) {
    event.stopPropagation();
    const opportunityId = event.currentTarget.dataset.id;
    const stage = event.target.value;
    if (!stage) return;

        this.isLoading = true;
        this.successMessage = '';
        this.errorMessage = '';

        updateOpportunityStage({ opportunityId, stage })
            .then(() => {
                this.successMessage = 'Statut de l\'opportunité mis à jour : ' + stage;
                return refreshApex(this.wiredOppsResult);
            })
            .catch(error => {
                this.errorMessage = error.body?.message;
            })
            .finally(() => {
                this.isLoading = false;
            });
    }

    handleShippingChange(event) {
    event.stopPropagation();
    const erpOrderId = event.currentTarget.dataset.id;
    const shippingStatus = event.target.value;
    if (!shippingStatus) return;

        this.isLoading = true;
        this.successMessage = '';
        this.errorMessage = '';

        updateShippingStatus({ erpOrderId, shippingStatus })
            .then(() => {
                this.successMessage = 'Statut expédition mis à jour : ' + shippingStatus;
                return refreshApex(this.wiredOrdersResult);
            })
            .catch(error => {
                this.errorMessage = error.body?.message;
            })
            .finally(() => {
                this.isLoading = false;
            });
    }
}