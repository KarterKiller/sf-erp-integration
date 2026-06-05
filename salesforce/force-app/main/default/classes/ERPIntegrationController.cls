public with sharing class ERPIntegrationController {

    @AuraEnabled(cacheable=true)
    public static List<Opportunity> getOpportunities(String accountId) {
        return [
            SELECT Id, Name, StageName, Amount, ERP_Order_Id__c, CloseDate
            FROM Opportunity
            WHERE AccountId = :accountId
            AND StageName = 'Closed Won'
            ORDER BY CloseDate DESC
            LIMIT 10
        ];
    }

    @AuraEnabled(cacheable=true)
    public static List<ERP_Order__c> getERPOrders(String accountId) {
        return [
            SELECT Id, Name, ERP_Order_Id__c, Shipping_Status__c, 
                   Product__c, Quantity__c, Total_Amount__c, Opportunity__c
            FROM ERP_Order__c
            WHERE Opportunity__r.AccountId = :accountId
            ORDER BY CreatedDate DESC
            LIMIT 10
        ];
    }

    @AuraEnabled
    public static void updateOpportunityStage(String opportunityId, String stage) {
        Opportunity opp = new Opportunity(Id = opportunityId, StageName = stage);
        update opp;
    }

    @AuraEnabled
    public static Map<String, Object> updateShippingStatus(String erpOrderId, String shippingStatus) {
        Http http = new Http();
        HttpRequest req = new HttpRequest();
        req.setEndpoint('https://api-adresse.data.gouv.fr'); // on changera par MuleSoft
        req.setMethod('POST');
        
        // Pour l'instant on met à jour directement
        List<ERP_Order__c> orders = [
            SELECT Id FROM ERP_Order__c 
            WHERE ERP_Order_Id__c = :erpOrderId 
            LIMIT 1
        ];
        
        if (!orders.isEmpty()) {
            orders[0].Shipping_Status__c = shippingStatus;
            update orders[0];
        }
        
        return new Map<String, Object>{ 'success' => true };
    }
}