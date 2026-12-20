package com.isrdc.utils;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;

import com.isrdc.entities.Contact;

import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
@Service
public class EmailSender {
	@Autowired
	private JavaMailSender mailsender;
  @Autowired
  private EmailPage ePage;
  
  public void sendReplyEmail(
	        Contact contact,
	        String subject,
	        String replyMessage
	) {

	    try {
	        MimeMessage mimeMessage = mailsender.createMimeMessage();

	        MimeMessageHelper helper = new MimeMessageHelper(
	            mimeMessage,
	            true,
	            "UTF-8"
	        );

	        helper.setFrom("khushi.cs231113@global.org.in");
	        helper.setTo(contact.getEmail());
	        helper.setReplyTo("khushi.cs231113@global.org.in");
	        helper.setSubject(subject);

	        String html = """
	            <div style="font-family:Arial,sans-serif;
	                        max-width:650px;
	                        margin:auto;
	                        padding:25px;
	                        color:#333;
	                        border:1px solid #eee;
	                        border-radius:10px;">

	                <h2 style="color:#2563eb;">
	                    CareerPilot AI Support
	                </h2>

	                <p>Hello %s,</p>

	                <div style="font-size:15px;line-height:1.8;">
	                    %s
	                </div>

	                <hr style="border:0;border-top:1px solid #eee;margin:25px 0;"/>

	                <p style="font-size:13px;color:#777;">
	                    This is a response to your contact message.
	                </p>

	                <p>
	                    Best Regards,<br/>
	                    <strong>CareerPilot AI Support Team</strong>
	                </p>

	            </div>
	            """.formatted(
	                escapeHtml(contact.getName()),
	                escapeHtml(replyMessage).replace("\n", "<br/>")
	            );

	        helper.setText(html, true);

	        mailsender.send(mimeMessage);

	    } catch (MessagingException e) {
	        throw new RuntimeException("Unable to prepare reply email.", e);
	    }
	}

	private String escapeHtml(String value) {
	    if (value == null) return "";

	    return value
	        .replace("&", "&amp;")
	        .replace("<", "&lt;")
	        .replace(">", "&gt;")
	        .replace("\"", "&quot;")
	        .replace("'", "&#39;");
	}
public void sendEmail(Contact contact) {

    try {
        MimeMessage mimeMessage = mailsender.createMimeMessage();

        MimeMessageHelper helper =
                new MimeMessageHelper(mimeMessage, true, "UTF-8");

        helper.setFrom("khushi.cs231113@global.org.in");
        helper.setTo("khushi.cs231113@global.org.in");
        helper.setReplyTo(contact.getEmail());

        helper.setSubject("New Contact Message - " + contact.getSubject());

        helper.setText(ePage.contactMessagePage(contact), true);

        mailsender.send(mimeMessage);

    } catch (Exception e) {
        e.printStackTrace();
        throw new RuntimeException("Unable to send contact email", e);
    }
}
	
	public void sendVerificationMail(String to,String username,String token) {
		String link="http://localhost:9090/verify-email?token="+token; 
		String subject="Verify your Email address";
		try {
			MimeMessage mimemsg=mailsender.createMimeMessage();
		MimeMessageHelper helper=new MimeMessageHelper(mimemsg,true);
		helper.setTo(to);
		helper.setSubject(subject);
		helper.setText(ePage.wlcPage(username,link),true);
		mailsender.send(mimemsg);
		}catch(Exception e){
			e.printStackTrace();
			
		}
	}
	
	public void sendEmailUpdateVerificationMail(String username,String token,String to,Integer userId) {
		  String link = "http://localhost:9090/verify-update-email?token="+
		            token + "&email=" + URLEncoder.encode(to, StandardCharsets.UTF_8) + "&userId=" + userId;

		String subject="Verify your Email address";
		try {
			MimeMessage mimemsg=mailsender.createMimeMessage();
		MimeMessageHelper helper=new MimeMessageHelper(mimemsg,true);
		helper.setTo(to);
		helper.setSubject(subject);
		helper.setText(ePage.emailUpdateVerificationPage(username, to, link),true);
		mailsender.send(mimemsg);
		}catch(Exception e){
			e.printStackTrace();
			
		}
	}
	
		public void sendPasswordResetMail(String to,String username,String token) {
			String link="http://localhost:9090/verify-passwordtoken?token="+token;
			String subject="Reset your password";
			
			try {
				MimeMessage mimemsg=mailsender.createMimeMessage();
			MimeMessageHelper helper=new MimeMessageHelper(mimemsg,true);
			helper.setTo(to);
			helper.setSubject(subject);
			helper.setText(ePage.passwordResetPage(username,link),true);
			mailsender.send(mimemsg);
			}catch(Exception e){
				e.printStackTrace();
				
			}
		
		
		
		
	}

}
