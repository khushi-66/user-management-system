package com.isrdc.events;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;

@Service

public class UserDataPublisher {
        @Autowired
	  private  ApplicationEventPublisher publisher;

	    public void publish(Integer userId) {
	    	System.out.println("========== EVENT publish==========");
	        System.out.println("User ID: "+ userId);
	        publisher.publishEvent(
	            new UserDataUpdatedEvent(userId)
	        );
	    }
}
