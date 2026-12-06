package com.isrdc.events;


import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Component;
import org.springframework.transaction.event.TransactionPhase;
import org.springframework.transaction.event.TransactionalEventListener;

import com.isrdc.services.AIInsightsService;

@Component

public class UserDataEventListener {
	@Autowired
private  AIInsightsService aiServ;

@Async
@TransactionalEventListener(
    phase = TransactionPhase.AFTER_COMMIT
)
public void handleUserDataUpdate(
    UserDataUpdatedEvent event
) {
	System.out.println("========== EVENT RECEIVED ==========");
    System.out.println("User ID: " + event.userId());
	   try {

		   aiServ.saveAndgenerate_Insights(event.userId());
           System.out.println(
               "AI Insights Generated and Saved Successfully!"
           );

       } catch (Exception e) {

           System.err.println(
               "AI Insights Generation Failed: "
               + e.getMessage()
           );
   
    
}

}

}
